import type { AventuraLevel, AventuraWorld } from "../types";
import { mundo1 } from "./mundo1";
import { mundo2 } from "./mundo2";
import { mundo3 } from "./mundo3";
import { mundo4 } from "./mundo4";
import { mundo5 } from "./mundo5";

export const WORLDS: AventuraWorld[] = [mundo1, mundo2, mundo3, mundo4, mundo5];

const ALL = WORLDS.flatMap((w) => w.levels);

export const findLevel = (id: string): AventuraLevel | null => ALL.find((l) => l.id === id) ?? null;

/** el siguiente del mismo mundo */
export function nextId(id: string): string | null {
  const levels = WORLDS.find((w) => w.levels.some((l) => l.id === id))?.levels ?? [];
  return levels[levels.findIndex((l) => l.id === id) + 1]?.id ?? null;
}
