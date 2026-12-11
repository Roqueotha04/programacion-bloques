/* Mundo 5: Núcleo hiperfuturista. 8 niveles; el 8.º con el jefe. Cómo escribirlos: build.ts */
import type { AventuraWorld } from "../types";
import { lvl, zone } from "./build";

export const mundo5: AventuraWorld = {
  n: 5,
  title: "Núcleo hiperfuturista",
  subtitle: "Todo junto: sierras, cañones y botones",
  env: "ultra",
  boss: "core",
  levels: [
    // provisorio: reemplazar por los 8 niveles
    lvl("w5n1", "El núcleo", "El botón cambia los bloques", zone("ultra", `
      .........*....*....*............
      S..............................G
      ################################
    `)),
  ],
};
