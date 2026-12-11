import type { Camera, Change, Editor, EditorContext, Level, Pos, Tool, View } from "./types";
import { CAMERA, LEVEL } from "./config";
import { EMPTY, PIECES, pieceByChar } from "./pieces";
import { findAll, getCell, setCell } from "./level";
import { clampCamera, screenToCell } from "./camera";
import { playSound } from "./sound";

type Point = { x: number; y: number };

/** un trazo más nuevo o más corto que esto se descarta al apoyar otro dedo */
const YOUNG_MS = 150;
const YOUNG_CELLS = 2;

/** trazo en curso: los cambios van por celda, para no repetirlas */
interface Stroke {
  id: number;
  /** cuándo empezó (ms) */
  start: number;
  level: Level;
  zone: number;
  /** última celda donde se puso una pieza con tope (inicio, meta, portales) */
  placed?: Pos;
  tool: Exclude<Tool, "pan">;
  cells: Map<string, Change>;
  last: Point;
}

/** como clampCamera, pero deja ver un margen a la derecha y arriba del mapa (ahí van los botones «+») */
export function clampEdit(cam: Camera, zone: { w: number; h: number }, view: View): void {
  const m = CAMERA.editMargin / cam.zoom;
  cam.y += m;
  clampCamera(cam, { w: zone.w + m, h: zone.h + m }, view);
  cam.y -= m;
}

/* Editor de bloques: pintar con un dedo o el mouse, mover y hacer zoom con dos dedos o la rueda */
export function attachEditor(canvas: HTMLCanvasElement, ctx: EditorContext): Editor {
  const pointers = new Map<number, Point & { touch: boolean }>();
  let stroke: Stroke | null = null;
  let panId: number | null = null;

  const view = (): View => ({ w: canvas.clientWidth, h: canvas.clientHeight });

  const local = (e: MouseEvent): Point => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const cellAt = (p: Point): Point => screenToCell(ctx.cam, view(), p.x, p.y);

  /** lo que estaba bajo `from` queda bajo `to`, con el zoom multiplicado por `scale` */
  function move(from: Point, to: Point, scale = 1) {
    const cam = ctx.cam;
    const v = view();
    const wx = cam.x + (from.x - v.w / 2) / cam.zoom;
    const wy = cam.y + (from.y - v.h / 2) / cam.zoom;
    if (scale !== 1) cam.zoom = Math.min(CAMERA.maxZoom, Math.max(CAMERA.minZoom, cam.zoom * scale));
    cam.x = wx - (to.x - v.w / 2) / cam.zoom;
    cam.y = wy - (to.y - v.h / 2) / cam.zoom;
    clampEdit(cam, ctx.level().zones[ctx.zone()], v);
  }

  const key = (c: Pos) => `${c.zone},${c.x},${c.y}`;

  /** cambia una celda y la anota en el trazo */
  function put(s: Stroke, at: Pos, after: string) {
    const z = s.level.zones[at.zone];
    const before = getCell(z, at.x, at.y);
    if (before === after) return;
    setCell(z, at.x, at.y, after);
    const c = s.cells.get(key(at));
    if (c) c.after = after;
    else s.cells.set(key(at), { ...at, before, after });
  }

  /** aplica la herramienta en una celda; devuelve si cambió algo */
  function apply(s: Stroke, x: number, y: number): boolean {
    const { level, tool, zone } = s;
    const z = level.zones[zone];
    if (x < 0 || y < 0 || x >= z.w || y >= z.h) return false;
    const piece = tool === "erase" ? null : PIECES[tool];
    const ch = piece?.ch ?? EMPTY;
    const current = getCell(z, x, y);
    // inicio y meta no se borran ni se pisan
    if (current === ch || pieceByChar(current)?.unique) return false;
    if (piece?.max) {
      const all = findAll(level, ch);
      if (all.length >= piece.max) {
        // se mueve la que puso este trazo (al arrastrar); si no, la primera
        const old = all.find((c) => s.placed && key(c) === key(s.placed)) ?? all[0];
        // la celda que deja recupera lo que tenía
        const prev = s.cells.get(key(old))?.before;
        put(s, old, prev && prev !== ch ? prev : EMPTY);
      }
      s.placed = { zone, x, y };
    }
    put(s, { zone, x, y }, ch);
    return true;
  }

  /** pinta desde la última celda hasta `to`, sin dejar huecos */
  function paintTo(s: Stroke, to: Point) {
    const from = s.last;
    const n = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y));
    const unique = s.tool !== "erase" && !!PIECES[s.tool].max;
    let changed = false;
    // las piezas con tope saltan directo; el resto recorre las celdas intermedias
    for (let i = unique || n === 0 ? n : 0; i <= n; i++) {
      const t = n ? i / n : 0;
      const x = Math.round(from.x + (to.x - from.x) * t);
      const y = Math.round(from.y + (to.y - from.y) * t);
      if (apply(s, x, y)) changed = true;
    }
    s.last = to;
    if (changed) playSound(s.tool === "erase" ? "erase" : "paint");
  }

  /** deshace el trazo sin anotarlo */
  function revert() {
    if (!stroke) return;
    for (const c of stroke.cells.values()) setCell(stroke.level.zones[c.zone], c.x, c.y, c.before);
    stroke = null;
  }

  function finish() {
    if (!stroke) return;
    const changes = [...stroke.cells.values()].filter((c) => c.before !== c.after);
    const same = stroke.level === ctx.level();
    stroke = null;
    if (same && changes.length) ctx.commit(changes);
  }

  function cancel() {
    revert();
    panId = null;
    pointers.clear();
  }

  /** anota el trazo en curso y olvida los punteros */
  function flush() {
    finish();
    panId = null;
    pointers.clear();
  }

  function down(e: PointerEvent) {
    if (!ctx.enabled()) return cancel();
    if (e.button < 0 || e.button > 2) return;
    e.preventDefault();
    const touch = e.pointerType === "touch";
    // un dedo "primario" nuevo significa que no queda ninguno viejo apoyado
    if (e.isPrimary) cancel();
    // solo los dedos se combinan entre sí
    if (pointers.size && (!touch || [...pointers.values()].some((p) => !p.touch))) return;
    const p = local(e);
    pointers.set(e.pointerId, { ...p, touch });
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // el puntero ya no existe
    }
    if (pointers.size > 1) {
      // segundo dedo: un trazo recién empezado era parte del gesto; uno largo se conserva
      if (stroke && (performance.now() - stroke.start < YOUNG_MS || stroke.cells.size <= YOUNG_CELLS)) revert();
      else finish();
      panId = null;
      return;
    }
    const tool = e.button === 2 ? "erase" : ctx.tool();
    if (e.button === 1 || tool === "pan") {
      panId = e.pointerId;
      return;
    }
    const cell = cellAt(p);
    stroke = { id: e.pointerId, start: performance.now(), level: ctx.level(), zone: ctx.zone(), tool, cells: new Map(), last: cell };
    paintTo(stroke, cell);
  }

  function moved(e: PointerEvent) {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    if (!ctx.enabled()) return cancel();
    e.preventDefault();
    const next = local(e);
    if (pointers.size > 1) {
      // dos dedos: mover y pellizcar alrededor del punto medio
      const pair = () => {
        const [a, b] = [...pointers.values()];
        return {
          mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
          dist: Math.hypot(a.x - b.x, a.y - b.y),
        };
      };
      const before = pair();
      p.x = next.x;
      p.y = next.y;
      const after = pair();
      move(before.mid, after.mid, before.dist > 0 && after.dist > 0 ? after.dist / before.dist : 1);
      return;
    }
    if (panId === e.pointerId) move(p, next);
    p.x = next.x;
    p.y = next.y;
    if (stroke?.id === e.pointerId && stroke.level === ctx.level()) {
      const cell = cellAt(next);
      if (cell.x !== stroke.last.x || cell.y !== stroke.last.y) paintTo(stroke, cell);
    }
  }

  function up(e: PointerEvent) {
    if (!pointers.has(e.pointerId)) return;
    if (!ctx.enabled()) return cancel();
    pointers.delete(e.pointerId);
    if (panId === e.pointerId) panId = null;
    if (stroke?.id === e.pointerId) finish();
  }

  function cancelled(e: PointerEvent) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (panId === e.pointerId) panId = null;
    if (stroke?.id === e.pointerId) revert();
  }

  function wheel(e: WheelEvent) {
    if (!ctx.enabled()) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? canvas.clientHeight : 1;
    let dx = e.deltaX * unit;
    let dy = e.deltaY * unit;
    const p = local(e);
    if (e.ctrlKey) {
      // pellizco del trackpad (o ctrl + rueda)
      move(p, p, Math.exp(-Math.max(-50, Math.min(50, dy)) * 0.01));
      return;
    }
    // la rueda del mouse recorre el nivel a lo largo (en mapas altos, hacia arriba y abajo; con Shift, a lo largo)
    const tall = ctx.level().zones[ctx.zone()].h > LEVEL.height;
    if (!dx && (e.shiftKey || !tall)) [dx, dy] = [dy, 0];
    move(p, { x: p.x - dx, y: p.y - dy });
  }

  const prevent = (e: Event) => e.preventDefault();
  const prevTouchAction = canvas.style.touchAction;
  canvas.style.touchAction = "none";

  const listeners = new AbortController();
  const opts = { signal: listeners.signal };
  canvas.addEventListener("pointerdown", down, opts);
  canvas.addEventListener("pointermove", moved, opts);
  canvas.addEventListener("pointerup", up, opts);
  canvas.addEventListener("pointercancel", cancelled, opts);
  // si se pierde la captura sin soltar, se trata como cancelado
  canvas.addEventListener("lostpointercapture", cancelled, opts);
  canvas.addEventListener("contextmenu", prevent, opts);
  canvas.addEventListener("wheel", wheel, { ...opts, passive: false });

  return {
    flush,
    detach() {
      listeners.abort();
      cancel();
      canvas.style.touchAction = prevTouchAction;
    },
  };
}
