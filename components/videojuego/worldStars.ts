import { starCount } from "@/lib/videojuego/progress";
import type { Progress } from "@/lib/videojuego/types";

export const WORLD_LEVELS = 8;

export const worldStars = (p: Progress, world: number): number =>
  Array.from({ length: WORLD_LEVELS }, (_, i) => starCount(p.stars[`w${world}n${i + 1}`] ?? 0)).reduce((a, b) => a + b, 0);
