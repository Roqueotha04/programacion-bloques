/* Mundo 4: Estación espacial. 8 niveles; el 8.º con el jefe. Cómo escribirlos: build.ts */
import type { AventuraWorld } from "../types";
import { lvl, zone } from "./build";

export const mundo4: AventuraWorld = {
  n: 4,
  title: "Estación espacial",
  subtitle: "Gravedad baja, ventiladores y láser",
  env: "space",
  boss: "octopus",
  levels: [
    // provisorio: reemplazar por los 8 niveles
    lvl("w4n1", "Despegue", "Acá se salta más alto", zone("space", `
      .........*....*....*............
      S..............................G
      ################################
    `, { lowGravity: true })),
  ],
};
