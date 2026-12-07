/* Une todo: bucle, modos, historial y avisos a la interfaz. */
import { loadArt } from "./art";
import { findLevel } from "./aventura";
import { followCamera, zoomFor } from "./camera";
import { BOSS, CAMERA, LEVEL, STEP } from "./config";
import { attachEditor, clampEdit } from "./editor";
import { createHistory } from "./history";
import { createInput } from "./input";
import { addZone, blankLevel, cloneLevel, find, removeZone, resizeHeight, resizeZone, setCell, warnings } from "./level";
import { bossOf, createWorld, step, warp } from "./physics";
import { BOSS_NAMES, PIECES } from "./pieces";
import { pistaLevel } from "./pista";
import { ALL_POWERS } from "./powers";
import { addResult, isProfe, loadProgress, saveProgress, starsOf, totalStars } from "./progress";
import { defaultLook } from "./heroes";
import { createRenderer } from "./render";
import { playSound, unlockSound } from "./sound";
import { loadLevel, loadLook, saveLevel, saveLook } from "./storage";
import type { BossKind, Camera, EditResult, Editor, Game, GameOptions, Level, Look, Memento, Mode, PieceId, Renderer, Scene, Snapshot, Tool, View, World } from "./types";

/** una caída más suave que esto (celdas/s) no hace ruido */
const LAND_SOUND_SPEED = 6;
const MAX_FRAME = 0.1;
const RECENT = 6;
const NO_KEYS: World["keys"] = [];
const NO_POWERS: World["powers"] = [];

export function createGame(canvas: HTMLCanvasElement, options: GameOptions): Game {
  const { source } = options;
  const editable = typeof source === "number";
  const aventura = typeof source === "string" ? findLevel(source) : null;
  const input = createInput();
  const history = createHistory();
  const cam: Camera = { x: 0, y: 0, zoom: 48, look: 0 };
  const editCam: Camera = { ...cam };
  const listeners = new Set<() => void>();

  let level: Level = typeof source === "number" ? (loadLevel(source) ?? blankLevel()) : source === "pista" ? pistaLevel() : (aventura?.level ?? blankLevel());
  let result: Snapshot["result"] = null;
  let boss: Snapshot["boss"] = null;
  save(); // un lugar vacío queda creado
  /* zona que se edita (al jugar manda world.zone) */
  let zone = find(level, PIECES.start.ch)?.zone ?? 0;
  let revision = 0;
  /* datos de la foto que salen del nivel: se recalculan solo cuando cambia */
  let info = levelInfo();
  let recent: PieceId[] = [];
  let world: World | null = null;
  let mode: Mode = "edit";
  let look: Look = loadLook();
  let tool: Tool = "ground";
  let renderer: Renderer | null = null;
  let view: View = { w: 0, h: 0 };
  let scene: Scene | null = null;
  let raf = 0;
  let last = 0;
  let acc = 0;
  /* al cambiar de modo cambia el tamaño del canvas: la cámara se acomoda en el cuadro siguiente */
  let relayout = false;
  let dead = false;
  let detachKeys: (() => void) | null = null;
  let editor: Editor | null = null;
  let observer: ResizeObserver | null = null;
  let snapshot: Snapshot = takeSnapshot();

  function save() {
    if (typeof source === "number") saveLevel(source, level);
  }

  function levelInfo() {
    return { zones: level.zones.map(({ env, w, h, name }) => ({ env, w, h, name })), warnings: warnings(level) };
  }

  /** mismo objeto mientras no cambie; derrotado queda con 0 golpes */
  function bossInfo(): Snapshot["boss"] {
    if (!world) return null;
    const found = bossOf(world);
    if (!found) return boss && boss.hp ? (boss = { ...boss, hp: 0 }) : boss;
    const kind = found.entity.kind as BossKind;
    const { hp } = found.entity;
    const here = found.zone === world.zone;
    if (!boss || boss.hp !== hp || boss.here !== here || boss.kind !== kind) boss = { kind, name: BOSS_NAMES[kind], hp, max: BOSS.hp, here };
    return boss;
  }

  function takeSnapshot(): Snapshot {
    const startHearts = level.opts.hearts;
    const hearts = world?.hearts ?? startHearts;
    return {
      mode,
      editable,
      tool,
      recent,
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      revision,
      name: level.name,
      zone: world?.zone ?? zone,
      zones: info.zones,
      warnings: info.warnings,
      status: world?.status ?? "play",
      hearts,
      maxHearts: Math.max(startHearts, hearts),
      startHearts,
      coins: world?.coins ?? 0,
      totalCoins: world?.totalCoins ?? 0,
      gems: world?.gems ?? 0,
      totalGems: world?.totalGems ?? 0,
      keys: world?.keys ?? NO_KEYS,
      look,
      ready: renderer !== null,
      tip: aventura?.tip ?? "",
      powers: world?.powers ?? NO_POWERS,
      infinite: source === "pista",
      damaged: (world?.damage ?? 0) > 0,
      boss: bossInfo(),
      result,
    };
  }

  function emit() {
    const next = takeSnapshot();
    if ((Object.keys(next) as (keyof Snapshot)[]).every((k) => next[k] === snapshot[k])) return;
    snapshot = next;
    listeners.forEach((fn) => fn());
  }

  function resetClock() {
    input.reset();
    input.state.jumpPressed = false;
    acc = 0;
    last = 0;
  }

  const current = () => level.zones[zone];

  /** cámara de edición: centrada en el inicio si está en la zona, o en el comienzo */
  function homeCamera() {
    const z = current();
    const s = find(level, PIECES.start.ch);
    cam.x = s?.zone === zone ? s.x + 0.5 : 0;
    cam.y = s?.zone === zone ? s.y + 0.5 : z.h;
    cam.zoom = Math.max(zoomFor(view), CAMERA.editMinZoom);
    cam.look = 0;
    clampEdit(cam, z, view);
  }

  /** pone la cámara sobre el jugador sin recorrido */
  function snapCamera(w: World) {
    cam.x = w.player.x + w.tuning.width / 2;
    cam.y = w.player.y + w.tuning.height / 2;
    cam.look = 0;
    followCamera(cam, w, 1, view, 10);
  }

  /* Acá van las reglas del juego: reaccionar a lo que pasó en el paso */
  function handleEvents(w: World) {
    for (let i = 0; i < w.events.length; i++) {
      const e = w.events[i];
      if (e.type === "land") {
        if (e.speed >= LAND_SOUND_SPEED) playSound("land");
      } else if (e.type === "respawn") snapCamera(w);
      else if (e.type === "portal") {
        playSound(e.type);
        snapCamera(w);
      }
      else playSound(e.type);
    }
  }

  /** guarda las estrellas de un nivel de Aventura */
  function finish(w: World) {
    if (!aventura) return;
    const profe = isProfe();
    const stars = starsOf(w);
    const { progress, unlocked } = addResult(loadProgress(profe), aventura.id, stars);
    saveProgress(progress, profe);
    result = { stars, best: progress.stars[aventura.id], total: totalStars(progress), unlocked };
  }

  function draw(dt: number) {
    if (!renderer || !scene) return;
    scene.level = level;
    scene.world = world;
    scene.mode = mode;
    scene.zone = world?.zone ?? zone;
    scene.look = look;
    scene.alpha = world && world.status !== "won" ? acc / STEP : 1;
    scene.dt = dt;
    renderer.draw(scene);
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(Math.max(0, (now - last) / 1000), MAX_FRAME) : 0;
    last = now;
    if (relayout && renderer) {
      relayout = false;
      view = renderer.resize();
      if (world) snapCamera(world);
      else clampEdit(cam, current(), view);
    }
    if (world) {
      if (world.status !== "won") {
        acc += dt;
        /* mientras muere se sigue simulando; al ganar se frena */
        while (acc >= STEP) {
          step(world, input.state, STEP);
          acc -= STEP;
          handleEvents(world);
          if (world.events.some((e) => e.type === "goal")) finish(world);
          if (world.events.length || world.status !== snapshot.status) emit();
          if ((world.status as World["status"]) === "won") {
            acc = 0;
            break;
          }
        }
      }
      followCamera(cam, world, world.status === "won" ? 1 : acc / STEP, view, dt);
    }
    draw(dt);
  }

  function setMode(next: Mode) {
    if (!renderer || (next === "edit" && (mode === "edit" || !editable))) return;
    editor?.flush();
    /* con un botón enfocado, Espacio o Enter lo volverían a apretar mientras se juega */
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    resetClock();
    if (next === "play") {
      if (mode === "edit") Object.assign(editCam, cam);
      world = createWorld(level, source === "pista" ? { powers: ALL_POWERS, infinite: true } : { powers: loadProgress().powers });
      result = null;
      boss = null;
      detachKeys ??= input.attachKeyboard();
    } else {
      world = null;
      result = null;
      detachKeys?.();
      detachKeys = null;
      Object.assign(cam, editCam);
    }
    mode = next;
    relayout = true;
    emit();
  }

  const canEdit = () => mode === "edit" && editable && renderer !== null;

  /** después de cualquier cambio del nivel */
  function changed() {
    revision++;
    info = levelInfo();
    save();
    emit();
  }

  const memento = (): Memento => ({ level: cloneLevel(level), zone });

  /** cambio de nivel con deshacer: fn modifica `level` y dice si pudo */
  function edit(fn: () => EditResult): EditResult {
    if (!canEdit()) return { ok: false, blocked: [] };
    editor?.flush();
    const before = memento();
    const result = fn();
    if (result.ok && JSON.stringify(before.level) !== JSON.stringify(level)) {
      history.push(before);
      zone = Math.min(zone, level.zones.length - 1);
      clampEdit(cam, current(), view);
      changed();
    }
    return result;
  }

  const apply = (fn: () => void) =>
    edit(() => {
      fn();
      return { ok: true, blocked: [] };
    });

  function undoRedo(kind: "undo" | "redo") {
    if (!canEdit()) return;
    editor?.flush();
    const m = history[kind](memento());
    if (!m) return;
    const moved = m.zone !== zone;
    level = m.level;
    zone = m.zone;
    if (moved) homeCamera();
    else clampEdit(cam, current(), view);
    changed();
  }

  function setZone(index: number) {
    if (!canEdit() || !level.zones[index] || index === zone) return;
    editor?.flush();
    zone = index;
    homeCamera();
    emit();
  }

  function setLook(next: Look) {
    look = { ...next };
    saveLook(look);
    emit();
  }

  function onKey(e: KeyboardEvent) {
    /* escribiendo (nombre del nivel) las teclas son del campo */
    if (e.altKey || (e.target instanceof Element && e.target.closest("input, textarea, select"))) return;
    const key = e.key.toLowerCase();
    if (e.ctrlKey || e.metaKey) {
      if (mode !== "edit" || (key !== "z" && key !== "y")) return;
      e.preventDefault();
      undoRedo(key === "y" || e.shiftKey ? "redo" : "undo");
    } else if (key === "enter") {
      /* un botón enfocado ya hace lo suyo con Enter */
      if (e.repeat || (e.target instanceof Element && e.target.closest("button, a, input"))) return;
      if (mode === "edit" || world?.status === "won") {
        e.preventDefault();
        setMode("play");
      }
    } else if (key === "escape") setMode("edit");
  }

  /* iOS solo habilita el audio desde un gesto del usuario */
  const GESTURES = ["pointerdown", "pointerup", "touchend", "keydown"] as const;
  GESTURES.forEach((type) => window.addEventListener(type, unlockSound, true));
  window.addEventListener("keydown", onKey);
  window.addEventListener("blur", resetClock);
  document.addEventListener("visibilitychange", resetClock);

  loadArt()
    .then((art) => {
      if (dead) return;
      renderer = createRenderer(canvas, art);
      view = renderer.resize();
      homeCamera();
      scene = { level, world, cam, mode, zone, look, alpha: 1, dt: 0 };
      editor = attachEditor(canvas, {
        level: () => level,
        zone: () => zone,
        cam,
        tool: () => tool,
        enabled: () => mode === "edit",
        commit(changes) {
          /* la foto anterior se arma deshaciendo el trazo sobre una copia */
          const before = memento();
          for (const c of changes) setCell(before.level.zones[c.zone], c.x, c.y, c.before);
          history.push(before);
          changed();
        },
      });
      observer = new ResizeObserver(() => {
        if (!renderer) return;
        const high = view.h;
        view = renderer.resize();
        if (!world) {
          /* al abrir o cerrar la fila de piezas, el piso queda a la vista */
          cam.y += (high - view.h) / 2 / cam.zoom;
          clampEdit(cam, current(), view);
        }
        /* cambiar el tamaño borra el canvas: se redibuja ya para que no parpadee */
        if (!relayout) draw(0);
      });
      observer.observe(canvas);
      raf = requestAnimationFrame(frame);
      emit();
      if (!editable || options.startMode === "play") setMode("play");
    })
    .catch((err) => console.error("No se pudo cargar el videojuego", err));

  return {
    input,
    setMode,
    setTool(next) {
      tool = next;
      if (next !== "erase" && next !== "pan") recent = [next, ...recent.filter((id) => id !== next)].slice(0, RECENT);
      emit();
    },
    undo: () => undoRedo("undo"),
    redo: () => undoRedo("redo"),
    resetLevel() {
      if (apply(() => void (level = blankLevel(level.name))).ok) {
        zone = 0;
        homeCamera();
        emit();
      }
    },
    setZone,
    addZone(env) {
      const result = edit(() => addZone(level, env));
      if (result.ok) setZone(level.zones.length - 1);
      return result;
    },
    removeZone(index) {
      const result = edit(() => {
        const r = removeZone(level, index);
        if (r.ok && index < zone) zone--;
        return r;
      });
      if (result.ok) {
        homeCamera();
        emit();
      }
      return result;
    },
    setEnv(env) {
      apply(() => void (current().env = env));
    },
    setLength: (w) => edit(() => resizeZone(level, zone, w)),
    setZoneHeight(h) {
      const before = current().h;
      const done = edit(() => resizeHeight(level, zone, h));
      if (done.ok) {
        // se crece por arriba: la vista queda donde estaba
        cam.y += current().h - before;
        clampEdit(cam, current(), view);
      }
      return done;
    },
    jumpToZone(index) {
      if (!world || source !== "pista" || !level.zones[index]) return;
      resetClock();
      warp(world, index);
      snapCamera(world);
      emit();
    },
    setName(name) {
      if (name.trim()) apply(() => void (level.name = name.trim()));
    },
    setHearts(hearts) {
      if (Number.isInteger(hearts) && hearts >= 1 && hearts <= LEVEL.maxHearts) apply(() => void (level.opts.hearts = hearts));
    },
    getMinimap() {
      const z = level.zones[world?.zone ?? zone];
      const w = view.w / cam.zoom;
      const h = view.h / cam.zoom;
      return { rows: world?.rows ?? z.rows, w: z.w, h: z.h, view: { x: cam.x - w / 2, y: cam.y - h / 2, w, h } };
    },
    panTo(x, y) {
      if (mode !== "edit") return;
      cam.x = x;
      cam.y = y;
      clampEdit(cam, current(), view);
    },
    setHero: (hero) => setLook(defaultLook(hero)),
    setLook,
    destroy() {
      editor?.flush(); // el trazo en curso no se pierde
      dead = true;
      cancelAnimationFrame(raf);
      observer?.disconnect();
      editor?.detach();
      GESTURES.forEach((type) => window.removeEventListener(type, unlockSound, true));
      detachKeys?.();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("blur", resetClock);
      document.removeEventListener("visibilitychange", resetClock);
      listeners.clear();
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    getSnapshot: () => snapshot,
  };
}
