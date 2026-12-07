/* Mundo 3: Glaciar. 8 niveles; el 8.º con el jefe. Cómo escribirlos: build.ts */
import type { AventuraWorld } from "../types";
import { lvl, zone } from "./build";

export const mundo3: AventuraWorld = {
  n: 3,
  title: "Glaciar",
  subtitle: "Hielo y cosas que flotan",
  env: "ice",
  boss: "yeti",
  levels: [
    // provisorio: reemplazar por los 8 niveles
    lvl("w3n1", "Primer hielo", "El hielo resbala", zone("ice", `
      .........*....*....*............
      S..............................G
      ################################
    `)),
  ],
};
