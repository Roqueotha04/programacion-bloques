import { LEVEL } from "./config";
import { HEROES, defaultLook } from "./heroes";
import { blankLevel, parseLevel } from "./level";
import type { Level, Look } from "./types";

const KEY = "videojuego-geni-v3";
/* el nivel único de la entrega anterior pasa al primer lugar; la clave vieja no se toca */
const OLD_KEY = "videojuego-geni-v2";
const LOOK_KEY = "videojuego-geni-look";
const HERO_KEY = "videojuego-geni-hero";

/* En el servidor no hay localStorage: el try lo cubre */
function read(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null; // guardado roto o sin acceso
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // sin espacio o bloqueado: se sigue sin guardar
  }
}

export function listLevels(): (Level | null)[] {
  const saved = read(KEY);
  const list = Array.isArray(saved) ? saved : [read(OLD_KEY)];
  const slots = Array.from({ length: LEVEL.slots }, (_, i) => parseLevel(list[i]));
  if (!Array.isArray(saved) && slots[0]) write(KEY, slots);
  return slots;
}

export function loadLevel(i: number): Level | null {
  return listLevels()[i] ?? null;
}

function setSlot(i: number, level: Level | null): void {
  if (!Number.isInteger(i) || i < 0 || i >= LEVEL.slots) return;
  const slots = listLevels();
  slots[i] = level;
  write(KEY, slots);
}

export function saveLevel(i: number, l: Level): void {
  setSlot(i, l);
}

export function createLevel(name?: string): number {
  const i = listLevels().indexOf(null);
  if (i >= 0) setSlot(i, blankLevel(name?.trim() || `Mi nivel ${i + 1}`));
  return i;
}

export function renameLevel(i: number, name: string): void {
  const level = loadLevel(i);
  if (level && name.trim()) setSlot(i, { ...level, name: name.trim() });
}

export function deleteLevel(i: number): void {
  setSlot(i, null);
}

const isHero = (id: unknown): id is Look["hero"] => HEROES.some((h) => h.id === id);
const isColor = (c: unknown): c is string => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);

export function loadLook(): Look {
  const saved = read(LOOK_KEY) as Partial<Look> | null;
  if (saved && isHero(saved.hero)) {
    const look = defaultLook(saved.hero);
    for (const k of ["main", "secondary", "detail"] as const) {
      const color = saved[k];
      if (isColor(color)) look[k] = color;
    }
    return look;
  }
  let old: string | null = null;
  try {
    old = localStorage.getItem(HERO_KEY); // héroe de la entrega anterior (texto sin comillas)
  } catch {
    // sin acceso
  }
  return defaultLook(isHero(old) ? old : HEROES[0].id);
}

export function saveLook(look: Look): void {
  write(LOOK_KEY, look);
}
