/* Cómo se escriben los niveles de la Aventura: dibujos de texto con los caracteres de pieces.ts.

   zone("city", [`
     ....$$....
     S........w
     ##########
   `, `
     ......G
     #######
   `], { h: 20 })

   Los trozos se pegan de izquierda a derecha, apoyados abajo (pueden tener altos distintos).
   "." (o espacio) es vacío; la sangría común se descuenta; las filas cortas se completan.
   El alto mínimo es 15 (se rellena arriba) y el máximo 60; el ancho, de 20 a 600. */
import { LEVEL } from "../config";
import { findAll } from "../level";
import { EMPTY, PIECES, PIECE_LIST, pieceByChar } from "../pieces";
import type { AventuraLevel, Env, Zone } from "../types";

export interface ZoneOptions {
  lowGravity?: boolean;
  name?: string;
  /** alto mínimo (para dejar cielo arriba) */
  h?: number;
}

function lines(chunk: string): string[] {
  const all = chunk.replace(/\r/g, "").split("\n");
  while (all.length && !all[0].trim()) all.shift();
  while (all.length && !all[all.length - 1].trim()) all.pop();
  const indent = Math.min(...all.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length));
  return all.map((l) => l.slice(indent).trimEnd().replaceAll(" ", EMPTY));
}

export function zone(env: Env, chunks: string | string[], options: ZoneOptions = {}): Zone {
  const parts = [chunks].flat().map(lines);
  const h = Math.max(LEVEL.height, options.h ?? 0, ...parts.map((p) => p.length));
  let rows = Array<string>(h).fill("");
  for (const part of parts) {
    const width = Math.max(...part.map((l) => l.length));
    const full = [...Array<string>(h - part.length).fill(""), ...part];
    rows = rows.map((r, y) => r + full[y].padEnd(width, EMPTY));
  }
  const w = Math.max(LEVEL.builtin.minW, rows[0].length);
  rows = rows.map((r) => r.padEnd(w, EMPTY));
  const bad = [...new Set(rows.join(""))].filter((ch) => ch !== EMPTY && !pieceByChar(ch));
  if (bad.length) throw new Error(`Caracteres que no son piezas: ${bad.join(" ")}`);
  const { name, lowGravity } = options;
  return { env, w, h, rows, ...(name && { name }), ...(lowGravity && { lowGravity }) };
}

export function lvl(id: string, name: string, tip: string, zones: Zone | Zone[], hearts = 3): AventuraLevel {
  return { id, name, tip, level: { v: 3, name, opts: { hearts }, zones: [zones].flat() } };
}

/** problemas de un nivel de fábrica ([] = bien). No dice si se puede ganar: eso lo prueba el solucionador */
export function checkLevel({ id, level }: AventuraLevel): string[] {
  const out: string[] = [];
  const m = /^w([1-5])n([1-8])$/.exec(id);
  if (!m) out.push("id no válido");
  const { zones } = level;
  const { minW, maxW, maxZones } = LEVEL.builtin;
  if (!zones.length || zones.length > maxZones) out.push("cantidad de zonas");
  for (const z of zones)
    if (z.w < minW || z.w > maxW || z.h < LEVEL.height || z.h > LEVEL.maxH || z.rows.length !== z.h || z.rows.some((r) => r.length !== z.w))
      out.push(`tamaño de zona ${z.w}x${z.h}`);
  const count = (ch: string) => findAll(level, ch).length;
  if (count(PIECES.start.ch) !== 1) out.push("tiene que haber un inicio");
  if (count(PIECES.goal.ch) !== 1) out.push("tiene que haber una meta");
  if (count(PIECES.gem.ch) !== 3) out.push("tiene que haber 3 gemas");
  for (const p of PIECE_LIST) {
    if (p.touch === "portal" && count(p.ch) % 2) out.push(`${p.name} sin pareja`);
    if (p.max && count(p.ch) > p.max) out.push(`demasiados: ${p.name}`);
    if (p.door && count(p.ch) && !count(PIECE_LIST.find((k) => k.key === p.door)!.ch)) out.push(`${p.name} sin llave`);
  }
  const bosses = PIECE_LIST.filter((p) => p.builtinOnly).reduce((n, p) => n + count(p.ch), 0);
  if (bosses !== (m?.[2] === "8" ? 1 : 0)) out.push("el jefe va solo (y siempre) en el nivel 8");
  return out;
}
