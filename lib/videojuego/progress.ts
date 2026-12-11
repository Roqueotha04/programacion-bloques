/* Progreso de la Aventura: estrellas, personajes que se ganan y poderes comprados. Sin DOM salvo localStorage. */
import { HEROES } from "./heroes";
import { POWERS } from "./powers";
import type { HeroId, PowerId, Progress, World } from "./types";

export const STAR = { goal: 1, gems: 2, unhurt: 4 };
export const HERO_STARS: Record<HeroId, number> = { explorer: 0, astronaut: 0, ninja: 12, fox: 28, knight: 48, alien: 72 };
/** 5 mundos × 8 niveles × 3 */
export const MAX_STARS = 120;

const KEY = "videojuego-geni-aventura";

/** `?profe` abre todo (y guarda aparte) */
export function isProfe(): boolean {
  return typeof location !== "undefined" && location.search.includes("profe");
}

export function loadProgress(profe = isProfe()): Progress {
  const out: Progress = { stars: {}, powers: [] };
  try {
    const raw = JSON.parse(localStorage.getItem(profe ? `${KEY}-profe` : KEY) ?? "null") as Partial<Progress> | null;
    for (const [id, mask] of Object.entries(raw?.stars ?? {})) if (/^w\dn\d$/.test(id) && Number.isInteger(mask)) out.stars[id] = mask & 7;
    if (Array.isArray(raw?.powers)) out.powers = POWERS.map((p) => p.id).filter((id) => raw.powers!.includes(id));
  } catch {
    // sin acceso o guardado roto
  }
  return out;
}

export function saveProgress(p: Progress, profe = isProfe()): void {
  try {
    localStorage.setItem(profe ? `${KEY}-profe` : KEY, JSON.stringify(p));
  } catch {
    // sin espacio o bloqueado
  }
}

export const starCount = (mask: number): number => (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1);
export const totalStars = (p: Progress): number => Object.values(p.stars).reduce((n, mask) => n + starCount(mask), 0);

/** estrellas del intento ganado */
export function starsOf(w: World): number {
  if (w.status !== "won") return 0;
  return STAR.goal | (w.totalGems > 0 && w.gems >= w.totalGems ? STAR.gems : 0) | (w.damage === 0 ? STAR.unhurt : 0);
}

export function addResult(p: Progress, id: string, mask: number): { progress: Progress; unlocked: HeroId[] } {
  const progress: Progress = { ...p, stars: { ...p.stars, [id]: (p.stars[id] ?? 0) | mask } };
  const before = totalStars(p);
  const after = totalStars(progress);
  return { progress, unlocked: HEROES.map((h) => h.id).filter((h) => HERO_STARS[h] > before && HERO_STARS[h] <= after) };
}

/** el primero de cada mundo está abierto; los demás, al llegar a la meta del anterior */
export function levelOpen(p: Progress, id: string, profe = isProfe()): boolean {
  const [world, n] = id.split("n");
  return profe || Number(n) <= 1 || !!((p.stars[`${world}n${Number(n) - 1}`] ?? 0) & STAR.goal);
}

export const heroOpen = (p: Progress, hero: HeroId, profe = isProfe()): boolean => profe || totalStars(p) >= HERO_STARS[hero];

export const powerPoints = (total: number): number => 2 + Math.floor(total / 8);
export const spentPoints = (powers: readonly PowerId[]): number => POWERS.reduce((n, p) => n + (powers.includes(p.id) ? p.cost : 0), 0);
export const freePoints = (p: Progress, profe = isProfe()): number => (profe ? 99 : powerPoints(totalStars(p)) - spentPoints(p.powers));

export function canBuy(p: Progress, id: PowerId, profe = isProfe()): boolean {
  const power = POWERS.find((x) => x.id === id)!;
  return !p.powers.includes(id) && (!power.needs || p.powers.includes(power.needs)) && power.cost <= freePoints(p, profe);
}

/** compra, o devuelve (junto con los que dependían de él); si no alcanza, queda igual */
export function togglePower(p: Progress, id: PowerId, profe = isProfe()): Progress {
  if (p.powers.includes(id)) {
    const gone = POWERS.filter((x) => x.needs === id).map((x) => x.id);
    return { ...p, powers: p.powers.filter((x) => x !== id && !gone.includes(x)) };
  }
  return canBuy(p, id, profe) ? { ...p, powers: [...p.powers, id] } : p;
}
