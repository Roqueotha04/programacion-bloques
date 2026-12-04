/* Solo servidor: configuración del profe (por vista: partes ocultas y mundos habilitados / sin progreso) y su sesión.
   Tabla: db/game_config.sql. Variables: DATABASE_URL, PROFE_USER, PROFE_PASS, PROFE_SECRET. */
import { neon } from "@neondatabase/serverless";
import { createHmac, timingSafeEqual } from "node:crypto";

export const EDITIONS = ["normal", "chicos", "python"] as const;
export type Edition = (typeof EDITIONS)[number];
/* por vista: partes ocultas y, por mundo, on (habilitado u oculto; sin on vale lo del código) y free («Sin progreso»).
   Se guarda en la misma columna hidden (jsonb). Un array viejo (solo partes) se lee como {parts: array, worlds: {}} */
export type WorldConfig = { on?: boolean; free?: boolean };
export type EditionConfig = { parts: number[]; worlds: Record<string, WorldConfig> };
export type HiddenConfig = Record<Edition, EditionConfig>;

export const SESSION_COOKIE = "genia-profe";
export const SESSION_HOURS = 8;

const blank = (): EditionConfig => ({ parts: [], worlds: {} });
const empty = (): HiddenConfig => ({ normal: blank(), chicos: blank(), python: blank() });
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const okNum = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);
const okKey = (k: string) => /^\d{1,2}$/.test(k);

/* lo guardado (o lo viejo) al formato nuevo, descartando lo que no sirve: nunca falla */
export function normConfig(x: unknown): EditionConfig {
  const out = blank();
  if (Array.isArray(x)) { out.parts = x.filter(okNum); return out; }
  if (!isObj(x)) return out;
  if (Array.isArray(x.parts)) out.parts = x.parts.filter(okNum);
  if (isObj(x.worlds))
    for (const [k, v] of Object.entries(x.worlds)) {
      if (!okKey(k) || !isObj(v)) continue;
      const w: WorldConfig = {};
      if (typeof v.on === "boolean") w.on = v.on;
      if (typeof v.free === "boolean") w.free = v.free;
      out.worlds[k] = w;
    }
  return out;
}

/* lo que manda el panel: estricto (devuelve null si algo no cumple). Acepta también el array viejo de partes */
export function parseConfig(x: unknown): EditionConfig | null {
  const raw = Array.isArray(x) ? { parts: x, worlds: {} } : x;
  if (!isObj(raw)) return null;
  for (const k of Object.keys(raw)) if (k !== "parts" && k !== "worlds") return null;
  const parts = raw.parts ?? [], worlds = raw.worlds ?? {};
  if (!Array.isArray(parts) || parts.length > 50 || !parts.every(okNum)) return null;
  if (!isObj(worlds) || Object.keys(worlds).length > 20) return null;
  const out: EditionConfig = { parts: [...new Set<number>(parts)], worlds: {} };
  for (const [k, v] of Object.entries(worlds)) {
    if (!okKey(k) || !isObj(v)) return null;
    const w: WorldConfig = {};
    for (const [f, b] of Object.entries(v)) {
      if ((f !== "on" && f !== "free") || typeof b !== "boolean") return null;
      w[f as keyof WorldConfig] = b;
    }
    out.worlds[k] = w;
  }
  return out;
}

function db() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta DATABASE_URL");
  return neon(url);
}

/* nunca falla: si la base no responde, no se oculta nada y el juego anda igual */
export async function readHidden(): Promise<HiddenConfig> {
  const cfg = empty();
  try {
    const rows = await db()`select edition, hidden from game_config`;
    for (const r of rows) {
      if ((EDITIONS as readonly string[]).includes(r.edition)) cfg[r.edition as Edition] = normConfig(r.hidden);
    }
  } catch (e) {
    console.error("game_config: no se pudo leer", e);
  }
  return cfg;
}

export async function writeHidden(edition: Edition, hidden: EditionConfig) {
  await db()`insert into game_config(edition, hidden, updated_at) values (${edition}, ${JSON.stringify(hidden)}::jsonb, now())
    on conflict (edition) do update set hidden = excluded.hidden, updated_at = now()`;
}

function same(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/* "ok", "bad" (usuario o contraseña mal) o "config" (el servidor no tiene PROFE_USER, PROFE_PASS o PROFE_SECRET) */
export function checkLogin(user: string, pass: string): "ok" | "bad" | "config" {
  const U = process.env.PROFE_USER?.trim(), P = process.env.PROFE_PASS?.trim();
  if (!U || !P || !process.env.PROFE_SECRET) return "config";
  return same(user.trim().toLowerCase(), U.toLowerCase()) && same(pass.trim(), P) ? "ok" : "bad";
}

function sign(payload: string) {
  const secret = process.env.PROFE_SECRET;
  if (!secret) throw new Error("Falta PROFE_SECRET");
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

/* token = vencimiento.firma (la cookie es httpOnly: el navegador no la puede leer ni falsificar) */
export function newSession() {
  const exp = String(Date.now() + SESSION_HOURS * 3600_000);
  return exp + "." + sign(exp);
}

export function validSession(token: string | undefined) {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  try { return same(sig, sign(exp)); } catch { return false; }
}
