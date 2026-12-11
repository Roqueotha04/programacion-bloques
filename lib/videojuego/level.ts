/* Nivel: los de fábrica, validación, migración, celdas y zonas. Sin DOM. */
import { LEVEL } from "./config";
import { EMPTY, PIECES, PIECE_LIST, pieceByChar } from "./pieces";
import type { EditResult, Env, Level, PieceId, Pos, Warning, Zone } from "./types";

export const ENVS: Env[] = ["city", "cave", "ice", "space", "ultra"];
/** superficie del suelo en un nivel nuevo */
const FLOOR = LEVEL.height - 3;

type Grid = { w: number; h: number; rows: string[] };

export function getCell(z: Grid, x: number, y: number): string {
  return z.rows[y]?.[x] ?? EMPTY;
}

export function setCell(z: Grid, x: number, y: number, ch: string): void {
  if (x < 0 || y < 0 || x >= z.w || y >= z.h) return;
  z.rows[y] = z.rows[y].slice(0, x) + ch + z.rows[y].slice(x + 1);
}

export function findAll(l: Level, ch: string): Pos[] {
  const out: Pos[] = [];
  l.zones.forEach((z, zone) =>
    z.rows.forEach((row, y) => {
      for (let x = row.indexOf(ch); x >= 0; x = row.indexOf(ch, x + 1)) out.push({ zone, x, y });
    }),
  );
  return out;
}

export function find(l: Level, ch: string): Pos | null {
  return findAll(l, ch)[0] ?? null;
}

export function cloneLevel(l: Level): Level {
  return { v: 3, name: l.name, opts: { ...l.opts }, zones: l.zones.map((z) => ({ ...z, rows: [...z.rows] })) };
}

function emptyZone(env: Env, w: number): Zone {
  return { env, w, h: LEVEL.height, rows: Array<string>(LEVEL.height).fill(EMPTY.repeat(w)) };
}

function fill(z: Zone, x: number, y: number, width: number, height: number, ch: string): void {
  for (let j = y; j < y + height; j++) for (let i = x; i < x + width; i++) setCell(z, i, j, ch);
}

/** zona vacía con piso */
function floorZone(env: Env, w: number): Zone {
  const z = emptyZone(env, w);
  fill(z, 0, FLOOR, w, LEVEL.height - FLOOR, PIECES.ground.ch);
  return z;
}

export function blankLevel(name = "Mi nivel"): Level {
  const z = floorZone("city", 60);
  setCell(z, 2, FLOOR - 1, PIECES.start.ch);
  setCell(z, z.w - 3, FLOOR - 1, PIECES.goal.ch);
  return { v: 3, name, opts: { hearts: 3 }, zones: [z] };
}

const done: EditResult = { ok: true, blocked: [] };
const refused = (blocked: PieceId[] = []): EditResult => ({ ok: false, blocked });
/** inicio o meta desde la columna fromX */
const keeps = (z: Zone, fromX = 0): PieceId[] => (["start", "goal"] as const).filter((id) => z.rows.some((r) => r.indexOf(PIECES[id].ch, fromX) >= 0));

export function addZone(l: Level, env: Env): EditResult {
  if (l.zones.length >= LEVEL.maxZones) return refused();
  l.zones.push(floorZone(env, LEVEL.minW));
  return done;
}

export function removeZone(l: Level, i: number): EditResult {
  const z = l.zones[i];
  if (!z || l.zones.length <= 1) return refused();
  const lost = keeps(z);
  if (lost.length) return refused(lost);
  l.zones.splice(i, 1);
  return done;
}

const validW = (w: number) => w >= LEVEL.minW && w <= LEVEL.maxW && w % LEVEL.segment === 0;

/** alarga o acorta por la derecha; no acorta si cortaría el inicio o la meta */
export function resizeZone(l: Level, i: number, w: number): EditResult {
  const z = l.zones[i];
  if (!z || !validW(w)) return refused();
  const lost = w < z.w ? keeps(z, w) : [];
  if (lost.length) return refused(lost);
  const ground = PIECES.ground.ch;
  // al alargar se continúa el piso del borde
  z.rows =
    w > z.w
      ? z.rows.map((r, y) => r + (y >= z.h - 3 && r[z.w - 1] === ground ? ground : EMPTY).repeat(w - z.w))
      : z.rows.map((r) => r.slice(0, w));
  z.w = w;
  return done;
}

/** crece con filas vacías arriba; se achica sacando las de arriba, sin perder el inicio ni la meta */
export function resizeHeight(l: Level, i: number, h: number): EditResult {
  const z = l.zones[i];
  if (!z || !Number.isInteger(h) || h < LEVEL.height || h > LEVEL.maxH) return refused();
  if (h < z.h) {
    const lost = keeps({ ...z, rows: z.rows.slice(0, z.h - h) });
    if (lost.length) return refused(lost);
    z.rows = z.rows.slice(z.h - h);
  } else z.rows = [...Array<string>(h - z.h).fill(EMPTY.repeat(z.w)), ...z.rows];
  z.h = h;
  return done;
}

export function warnings(l: Level): Warning[] {
  const out: Warning[] = [];
  if (!find(l, PIECES.start.ch)) out.push({ code: "no-start", text: "Falta el inicio" });
  if (!find(l, PIECES.goal.ch)) out.push({ code: "no-goal", text: "Falta la meta" });
  for (const p of PIECE_LIST) {
    if (p.touch === "portal") {
      const all = findAll(l, p.ch);
      if (all.length === 1) out.push({ code: "portal", text: `${p.name}: falta su pareja`, at: all[0] });
    } else if (p.door) {
      const door = find(l, p.ch);
      const key = PIECE_LIST.find((k) => k.key === p.door)!;
      if (door && !find(l, key.ch)) out.push({ code: "door", text: `${p.name} sin llave`, at: door });
    }
  }
  return out;
}

const int = (n: unknown, max: number): n is number => Number.isInteger(n) && (n as number) > 0 && (n as number) <= max;

function parseGrid(data: Record<string, unknown>): Grid | null {
  const { w, h, rows } = data;
  if (!int(w, 1000) || !int(h, 200) || !Array.isArray(rows) || rows.length !== h) return null;
  const ok = (r: unknown) => typeof r === "string" && r.length === w && [...r].every((c) => c === EMPTY || pieceByChar(c));
  return rows.every(ok) ? { w, h, rows: [...(rows as string[])] } : null;
}

/** v1/v2 -> una zona: alto 15 (se completa o recorta arriba) y largo al tramo siguiente */
function migrate(g: Grid, env: Env): Zone {
  const w = Math.min(LEVEL.maxW, Math.max(LEVEL.minW, Math.ceil(g.w / LEVEL.segment) * LEVEL.segment));
  const z = emptyZone(env, w);
  const dy = LEVEL.height - g.h;
  g.rows.forEach((r, y) => {
    if (y + dy >= 0) z.rows[y + dy] = r.slice(0, w).padEnd(w, EMPTY);
  });
  // inicio y meta no se pierden al recortar
  for (const ch of [PIECES.start.ch, PIECES.goal.ch]) {
    if (z.rows.some((r) => r.includes(ch))) continue;
    g.rows.forEach((r, y) => {
      const x = r.indexOf(ch);
      if (x >= 0) setCell(z, Math.min(x, w - 1), Math.max(0, y + dy), ch);
    });
  }
  return z;
}

/** devuelve una copia limpia del nivel (v1 y v2 se migran), o null si lo guardado no sirve */
export function parseLevel(raw: unknown): Level | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;
  const hearts = (data.opts as Level["opts"] | undefined)?.hearts;
  if (data.v === 1 || data.v === 2) {
    const g = parseGrid(data);
    if (!g) return null;
    if (data.v === 1) return { v: 3, name: "Mi nivel", opts: { hearts: 3 }, zones: [migrate(g, "city")] };
    const env = data.env as Env;
    if (typeof data.name !== "string" || !ENVS.includes(env) || !int(hearts, LEVEL.maxHearts)) return null;
    return { v: 3, name: data.name, opts: { hearts }, zones: [migrate(g, env)] };
  }
  const { v, name, zones } = data;
  if (v !== 3 || typeof name !== "string" || !int(hearts, LEVEL.maxHearts)) return null;
  if (!Array.isArray(zones) || !zones.length || zones.length > LEVEL.maxZones) return null;
  const out: Zone[] = [];
  for (const z of zones as unknown[]) {
    if (!z || typeof z !== "object") return null;
    const g = parseGrid(z as Record<string, unknown>);
    const { env, name: zoneName, lowGravity } = z as Zone;
    if (!g || g.h < LEVEL.height || g.h > LEVEL.maxH || !validW(g.w) || !ENVS.includes(env)) return null;
    out.push({ env, ...g, ...(typeof zoneName === "string" && { name: zoneName }), ...(lowGravity === true && { lowGravity }) });
  }
  const level: Level = { v: 3, name, opts: { hearts }, zones: out };
  const bad = (p: (typeof PIECE_LIST)[number]) => (p.builtinOnly && find(level, p.ch)) || (p.max && findAll(level, p.ch).length > p.max);
  return PIECE_LIST.some(bad) ? null : level;
}
