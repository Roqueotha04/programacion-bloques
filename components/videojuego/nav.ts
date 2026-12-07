import type { Source } from "@/lib/videojuego/types";

/* Pantallas de la ruta: estado de React más una entrada en el historial, sin cambiar la URL (así `?profe` se conserva). */
export type Screen =
  | { name: "menu" }
  | { name: "aventura" }
  | { name: "world"; n: number }
  | { name: "levels" }
  | { name: "hero" }
  | { name: "game"; source: Source; play: boolean };
