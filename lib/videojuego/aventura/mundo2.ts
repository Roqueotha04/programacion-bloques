/* Mundo 2: Cueva de cristal. 8 niveles; el 8.º con el jefe. Cómo escribirlos: build.ts */
import type { AventuraWorld } from "../types";
import { lvl, zone } from "./build";

export const mundo2: AventuraWorld = {
  n: 2,
  title: "Cueva de cristal",
  subtitle: "Llaves, portales y saltarines",
  env: "cave",
  boss: "golem",
  levels: [
    // provisorio: reemplazar por los 8 niveles
    lvl("w2n1", "La entrada", "La llave abre la puerta", zone("cave", `
      .........*....*....*............
      S..............................G
      ################################
    `)),
  ],
};
