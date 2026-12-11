/* Dibujos del videojuego en pixel-art, generados una sola vez en canvas (sin imágenes externas) */
import { Pix, bossPix, cannonPix, emitterPix, flyerPix, jumperPix, platformPix, sawPix, walkerPix } from "./entityArt";
import type { Env, PieceId } from "./types";

/** las piezas que cambian de color según el ambiente de la zona */
export interface Terrain {
  ground: HTMLCanvasElement;
  groundTop: HTMLCanvasElement;
  rock: HTMLCanvasElement;
  platform: HTMLCanvasElement;
}

export interface Backdrop {
  /** cielo, de arriba hacia abajo */
  sky: [string, string, string];
  /** de atrás hacia adelante */
  layers: Layer[];
  /** animación extra del fondo (la dibuja render.ts) */
  fx?: "snow" | "ultra";
  /** cortinas de aurora (hielo) u hologramas que giran (ultra) */
  props?: HTMLCanvasElement[];
}

export interface Art {
  /* piezas de 16x16 px */
  ground: HTMLCanvasElement;
  /** suelo con borde de neón (sin nada sólido arriba) */
  groundTop: HTMLCanvasElement;
  rock: HTMLCanvasElement;
  platform: HTMLCanvasElement;
  spikes: HTMLCanvasElement;
  /** [suelto, apretado] */
  spring: HTMLCanvasElement[];
  /** giro de la moneda */
  coin: HTMLCanvasElement[];
  /** [bajada, izada]: 16x24, sobresale media celda hacia arriba */
  flag: HTMLCanvasElement[];
  goal: HTMLCanvasElement;
  /** cuadros de animación de cada pieza (para las quietas, uno solo). Los portales miden 16x24 */
  tiles: Record<PieceId, HTMLCanvasElement[]>;
  /** lava con más lava arriba */
  lavaDeep: HTMLCanvasElement[];
  /** bloques de interruptor: [sólido, apagado] */
  gates: Record<"on" | "off", HTMLCanvasElement[]>;
  /** botón: [sin tocar, interruptor invertido, hundido] */
  button: HTMLCanvasElement[];
  terrain: Record<Env, Terrain>;
  backdrops: Record<Env, Backdrop>;
}

export interface Layer {
  /** tira que se repite hacia los costados; su borde de abajo apoya en el de la pantalla */
  img: HTMLCanvasElement;
  /** color con el que sigue hacia abajo ("" = nada) */
  base: string;
  /** color con el que sigue hacia arriba (techos) */
  ceil?: string;
  /** cuánto se mueve respecto de la cámara */
  depth: number;
}

export const BG_W = 480;
export const BG_H = 270;

type G = CanvasRenderingContext2D;

function make(w: number, h: number, paint: (g: G) => void): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d")!);
  return c;
}

function box(g: G, color: string, x: number, y: number, w: number, h: number) {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
}

function grid(g: G, rows: string[], pal: Record<string, string>, x0 = 0, y0 = 0) {
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) if (row[x] !== ".") box(g, pal[row[x]], x0 + x, y0 + y, 1, 1);
  });
}

const O = "#12142b"; // contorno

interface Ground {
  base: string;
  joint: string;
  light: string;
  speck: string;
  /** borde de arriba: brillo, color, sombra */
  edge: [string, string, string];
  rock: [string, string, string, string];
  gem: [string, string];
}

const GROUNDS: Record<Env, Ground> = {
  city: {
    base: "#27346b", joint: "#1d2756", light: "#34468a", speck: "#4a63b8",
    edge: ["#8ff6ff", "#2fc8f0", "#1b6fb0"], rock: ["#5d6cae", "#8b9bda", "#3b477f", "#47548f"], gem: ["#ff5fc8", "#ffb3e6"],
  },
  cave: {
    base: "#4a2f52", joint: "#34203c", light: "#62406a", speck: "#8a5c94",
    edge: ["#f0c8ff", "#c070e8", "#7a3ca8"], rock: ["#7a5878", "#a8849e", "#4e3550", "#634763"], gem: ["#5ff0c8", "#d0fff0"],
  },
  space: {
    base: "#4b556c", joint: "#343c50", light: "#66718c", speck: "#8c98b4",
    edge: ["#ffffff", "#c4cee4", "#7d89a8"], rock: ["#8a94ac", "#c0c9de", "#586078", "#6a738c"], gem: ["#ffb030", "#ffe4a0"],
  },
  ice: {
    base: "#3d6c8c", joint: "#2c5270", light: "#5a90b0", speck: "#9ccce0",
    edge: ["#ffffff", "#cff4ff", "#7ab8d8"], rock: ["#7fb0cc", "#c8ecff", "#4c7c9c", "#5e90ac"], gem: ["#ffffff", "#cff4ff"],
  },
  ultra: {
    base: "#2a1a4a", joint: "#1a0e32", light: "#42286e", speck: "#8a5cd8",
    edge: ["#fff2a8", "#ff4dd8", "#8a1c90"], rock: ["#5a3c90", "#9a70e0", "#34205c", "#442c74"], gem: ["#4dfff0", "#d0fffa"],
  },
};

function soil(g: G, c: Ground) {
  box(g, c.base, 0, 0, 16, 16);
  box(g, c.joint, 0, 7, 16, 1);
  box(g, c.joint, 0, 15, 16, 1);
  box(g, c.joint, 11, 0, 1, 7);
  box(g, c.joint, 4, 8, 1, 7);
  box(g, c.light, 0, 8, 4, 1);
  box(g, c.light, 5, 8, 11, 1);
  box(g, c.speck, 13, 3, 2, 1);
}

function groundTop(g: G, c: Ground) {
  soil(g, c);
  box(g, c.edge[0], 0, 0, 16, 1);
  box(g, c.edge[1], 0, 1, 16, 2);
  box(g, c.edge[2], 0, 3, 16, 1);
  box(g, O, 0, 4, 16, 1);
  box(g, c.edge[1], 3, 5, 2, 1);
}

/** nieve acumulada con carámbanos */
function snowTop(g: G, c: Ground) {
  soil(g, c);
  box(g, "#ffffff", 0, 0, 16, 3);
  [2, 3, 4, 4, 2, 1, 1, 2, 3, 3, 1, 1, 2, 4, 3, 2].forEach((n, x) => {
    box(g, x % 5 ? "#e4f6ff" : "#ffffff", x, 3, 1, n);
    box(g, "#8cc4e4", x, 3 + n, 1, 1);
  });
  for (const x of [3, 13]) box(g, "#cff4ff", x, 9, 1, 3);
}

/** borde de energía y circuitos */
function ultraTop(g: G, c: Ground) {
  soil(g, c);
  box(g, "#ffffff", 0, 0, 16, 1);
  box(g, "#4dfff0", 0, 1, 16, 1);
  box(g, c.edge[1], 0, 2, 16, 2);
  box(g, c.edge[2], 0, 4, 16, 1);
  box(g, O, 0, 5, 16, 1);
  box(g, "#4dfff0", 3, 9, 1, 4);
  box(g, "#4dfff0", 3, 12, 6, 1);
  box(g, "#ffffff", 8, 12, 2, 2);
  box(g, "#ffd23f", 12, 8, 2, 2);
}

function rock(g: G, c: Ground) {
  const [base, light, dark, inner] = c.rock;
  box(g, O, 0, 0, 16, 16);
  box(g, base, 1, 1, 14, 14);
  box(g, light, 1, 1, 14, 2);
  box(g, light, 1, 1, 2, 14);
  box(g, dark, 1, 13, 14, 2);
  box(g, dark, 13, 3, 2, 12);
  box(g, inner, 4, 4, 8, 8);
  box(g, c.gem[0], 6, 7, 4, 2);
  box(g, c.gem[1], 6, 7, 2, 1);
  for (const x of [3, 12]) for (const y of [3, 12]) box(g, "#e4e9ff", x, y, 1, 1);
}

function platform(g: G, c: Ground) {
  box(g, O, 0, 0, 16, 6);
  box(g, c.edge[0], 0, 0, 16, 1);
  box(g, c.edge[1], 0, 1, 16, 1);
  box(g, c.rock[0], 0, 2, 16, 3);
  box(g, c.rock[2], 2, 3, 4, 1);
  box(g, c.rock[2], 10, 3, 4, 1);
}

/* ---------- piezas ---------- */

function ice(g: G) {
  box(g, "#2a6a9c", 0, 0, 16, 16);
  box(g, "#7fd0f4", 1, 1, 14, 14);
  box(g, "#a8e8ff", 1, 1, 14, 6);
  box(g, "#ffffff", 0, 0, 16, 2);
  for (const [x, y, n] of [[3, 12, 6], [9, 12, 3], [12, 8, 3]]) for (let i = 0; i < n; i++) box(g, "#e4faff", x + i, y - i, 1, 1);
  box(g, "#4aa4d8", 1, 14, 14, 1);
  box(g, "#4aa4d8", 14, 3, 1, 12);
}

function mud(g: G) {
  box(g, "#5a3820", 0, 0, 16, 16);
  box(g, "#442a18", 0, 11, 16, 5);
  box(g, "#8a5c34", 0, 0, 16, 4);
  box(g, "#b07e4c", 1, 0, 5, 1);
  box(g, "#b07e4c", 9, 0, 4, 1);
  // gotas que chorrean
  for (const [x, n] of [[2, 3], [7, 5], [12, 2]]) box(g, "#8a5c34", x, 4, 2, n);
  for (const [x, y] of [[4, 11], [11, 8], [13, 13]]) {
    box(g, "#2f1c10", x, y, 2, 2);
    box(g, "#a0724a", x, y, 1, 1);
  }
}

/** f = 0..3, dir = -1 izquierda, 1 derecha */
function conveyor(g: G, f: number, dir: number) {
  box(g, O, 0, 0, 16, 16);
  box(g, "#3a4054", 0, 1, 16, 6);
  // flechas de la banda, que avanzan
  for (let x = -8; x < 24; x += 8) {
    const x0 = x + dir * f * 2;
    for (let i = 0; i < 3; i++) {
      box(g, "#ffd23f", x0 + dir * i, 1 + i, 2, 1);
      box(g, "#ffd23f", x0 + dir * i, 6 - i, 2, 1);
    }
  }
  box(g, "#c9d2ee", 0, 0, 16, 1);
  box(g, "#5a6488", 0, 9, 16, 6);
  box(g, "#8491c0", 0, 9, 16, 1);
  // rodillos girando
  const [sx, sy] = [[0, -1], [1, 0], [0, 0], [-1, 0]][dir > 0 ? f : (4 - f) % 4];
  for (const cx of [4, 12]) {
    box(g, O, cx - 3, 10, 6, 5);
    box(g, "#c9d2ee", cx - 2, 11, 4, 3);
    box(g, O, cx - 1 + sx, 12 + sy, 2, 1);
  }
}

function fan(g: G, f: number) {
  box(g, O, 0, 0, 16, 16);
  box(g, "#57679f", 1, 3, 14, 12);
  box(g, "#8b9bda", 1, 3, 14, 1);
  box(g, "#1a2148", 2, 5, 12, 8);
  // aspas de costado: se acortan y alargan al girar
  const w = [6, 4, 2, 4][f];
  box(g, "#8fd6d0", 8 - w, 8, w, 2);
  box(g, "#d8fff8", 8, 8, w, 2);
  box(g, "#ffffff", 7, 7, 2, 4);
  // rejilla de arriba
  box(g, "#c9d2ee", 0, 0, 16, 2);
  for (let x = 1; x < 16; x += 3) box(g, O, x, 0, 1, 2);
  for (const x of [2, 13]) box(g, "#c9d2ee", x, 13, 1, 1);
}

/** f = 0..7; surface: con la superficie ondulada (arriba no hay más lava) */
function lava(g: G, f: number, surface: boolean) {
  for (let x = 0; x < 16; x++) {
    const top = surface ? 4 + Math.round(Math.sin(((x + f * 2) / 16) * Math.PI * 2) * 1.4) : 0;
    box(g, "#e8481a", x, top, 1, 16 - top);
    if (surface) {
      box(g, "#fff0a0", x, top, 1, 1);
      box(g, "#ffb02e", x, top + 1, 1, 2);
    }
  }
  // manchas que derivan y burbujas que suben
  for (const [x, y, w] of [[1, 9, 5], [9, 13, 4]]) {
    const dx = (x + f * 2) % 16;
    box(g, "#ff7a1f", dx, y, w, 2);
    box(g, "#ff7a1f", dx - 16, y, w, 2);
  }
  box(g, "#a82414", (12 - f + 16) % 16, 11, 3, 1);
  const rise = 14 - f;
  box(g, "#ffd23f", 6, rise, 2, 2);
  box(g, "#fff0a0", 6, rise, 1, 1);
}

const GEM = [
  "....oooooooo....",
  "...owwppppPPo...",
  "..owwppppppPPo..",
  ".oooooooooooooo.",
  "..opwwppppPPqo..",
  "...opwppppPqo...",
  "....opwppPqo....",
  ".....opppqo.....",
  "......opqo......",
  ".......oo.......",
];

const HEART = [
  "..ooo....ooo....",
  ".opppo..opppo...",
  "opwwppoopppPPo..",
  "opwpppppppppPo..",
  "oppppppwwppPPo..",
  "oppppwwwwwwPPo..",
  ".opppwwwwwwPo...",
  "..opppPwwPPo....",
  "...opppPPPo.....",
  "....opPPPo......",
  ".....oPPo.......",
  "......oo........",
];

const KEY = [
  "..oooo..........",
  ".owcccoo........",
  "owcoocccoooooooo",
  "ocoo.ocwwwwwwwwo",
  "ocoo.occcccccCCo",
  "occoocCCooCoCCo.",
  ".occCCoo.oCoCCo.",
  "..oooo...ooooo..",
];

type KeyTone = [light: string, color: string, dark: string];

const KEY_TONES: KeyTone[] = [
  ["#ffb0b0", "#ff4d4d", "#a82a38"],
  ["#b8ccff", "#4d7dff", "#2a46a8"],
  ["#fff8c0", "#ffd92e", "#b8871c"],
];

function key(g: G, [light, color, dark]: KeyTone) {
  grid(g, KEY, { o: O, w: light, c: color, C: dark }, 0, 4);
}

function door(g: G, [light, color, dark]: KeyTone) {
  box(g, O, 0, 0, 16, 16);
  box(g, color, 1, 1, 14, 14);
  box(g, light, 1, 1, 14, 1);
  box(g, light, 1, 1, 1, 14);
  box(g, dark, 1, 14, 14, 1);
  box(g, dark, 14, 2, 1, 13);
  box(g, dark, 3, 3, 10, 10);
  box(g, color, 4, 4, 8, 8);
  // cerradura
  box(g, O, 6, 5, 4, 4);
  box(g, O, 7, 9, 2, 3);
  box(g, light, 7, 6, 2, 1);
  for (const x of [2, 13]) for (const y of [2, 13]) box(g, light, x, y, 1, 1);
}

const PORTAL_TONES: KeyTone[] = [
  ["#d8fbff", "#2ee6ff", "#0f6f9c"],
  ["#fff0d0", "#ff9a2e", "#a8480f"],
  ["#e0ffe0", "#4dff6a", "#1a8c3c"],
  ["#f0e0ff", "#a56bff", "#4e28a0"],
];

/** óvalo de 16x24 con un remolino que gira; f = 0..7 */
function portal(g: G, f: number, [light, color, dark]: KeyTone) {
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 16; x++) {
      const u = (x - 7.5) / 7.8;
      const v = (y - 11.5) / 11.8;
      const r = Math.hypot(u, v);
      if (r > 1) continue;
      const swirl = (Math.atan2(v, u) / (Math.PI * 2)) * 3 + r * 2.2 - f / 8;
      const band = swirl - Math.floor(swirl);
      const c = r > 0.86 ? O : r > 0.68 ? color : r < 0.2 ? "#ffffff" : band < 0.3 ? light : band < 0.62 ? color : dark;
      box(g, c, x, y, 1, 1);
    }
}

const PLANT = [
  "......oo........",
  ".....ogGo..oo...",
  "..oo.ogGo.ogGo..",
  ".ogGoogGooggGo..",
  ".oggGoggGogGo...",
  "..ogGGogGggGo...",
  "...oggGggGGo....",
  "....ooggGoo.....",
  "...ooooooooo....",
  "...oqqqqqqQo....",
  "....oqqqqQo.....",
  "....oqqqQQo.....",
  "....ooooooo.....",
];

function plant(g: G) {
  grid(g, PLANT, { o: O, g: "#7ae88a", G: "#2f9c58", q: "#e87a4a", Q: "#a84a32" }, 1, 3);
}

function lamp(g: G) {
  box(g, "rgba(255,240,150,.18)", 2, 0, 12, 11);
  box(g, "rgba(255,240,150,.22)", 4, 1, 8, 9);
  box(g, O, 5, 1, 6, 8);
  box(g, "#ffe680", 6, 3, 4, 5);
  box(g, "#fffbe0", 6, 3, 2, 3);
  box(g, "#57679f", 5, 2, 6, 1);
  box(g, O, 6, 9, 4, 7);
  box(g, "#8b9bda", 7, 9, 1, 6);
  box(g, "#57679f", 8, 9, 1, 6);
  box(g, O, 4, 14, 8, 2);
}

function antenna(g: G, on: boolean) {
  box(g, O, 6, 3, 4, 13);
  box(g, "#c0c8d8", 7, 4, 1, 12);
  box(g, "#7d89a8", 8, 4, 1, 12);
  for (const [y, w] of [[7, 12], [11, 8]]) {
    box(g, O, 8 - w / 2, y - 1, w, 3);
    box(g, "#c0c8d8", 9 - w / 2, y, w - 2, 1);
  }
  box(g, O, 5, 0, 6, 5);
  box(g, on ? "#ff5f6f" : "#7a2a3c", 6, 1, 4, 3);
  if (on) box(g, "#ffd0d4", 6, 1, 2, 1);
  box(g, O, 3, 15, 10, 1);
}

const CRYSTAL = [
  ".......o........",
  "......owo.......",
  ".....owcCo......",
  ".....owcCo..o...",
  ".....owcCo.owo..",
  "..o..owcCoowCo..",
  ".owo.owcCoowCo..",
  ".owCoowcCowcCo..",
  ".owcCowcCowcCo..",
  "..owcCwcCwcCo...",
  "..owcCwcCcCCo...",
  ".oooooooooooooo.",
];

function crystal(g: G) {
  grid(g, CRYSTAL, { o: O, w: "#e8fbff", c: "#8ad8ff", C: "#4a86d8" }, 0, 4);
}

const SPIKES = [
  "...o.......o....",
  "..owo.....owo...",
  "..owo.....owo...",
  ".owgGo...owgGo..",
  ".owgGo...owgGo..",
  "owggGGo.owggGGo.",
  "owggGGo.owggGGo.",
];

function spikes(g: G) {
  const pal = { o: O, w: "#ffffff", g: "#c9d2ee", G: "#8491c0" };
  grid(g, SPIKES, pal, 0, 7);
  box(g, O, 0, 13, 16, 3);
  box(g, "#ff4d6d", 0, 14, 16, 1);
}

/** down: el resorte apretado */
function spring(g: G, down: boolean) {
  const top = down ? 10 : 5;
  box(g, O, 1, top, 14, 4);
  box(g, "#ffe066", 2, top + 1, 12, 1);
  box(g, "#ff9f2e", 2, top + 2, 12, 1);
  for (let y = top + 4; y < 14; y += 2) {
    box(g, "#c9d2ee", 4, y, 8, 1);
    box(g, "#57679f", 5, y + 1, 6, 1);
  }
  box(g, O, 2, 13, 12, 3);
  box(g, "#8b9bda", 3, 14, 10, 1);
}

/** r: medio ancho visible, para simular el giro */
function coin(g: G, r: number) {
  // elipse fila por fila, con contorno
  for (let y = -6; y < 6; y++) {
    const w = Math.max(1, Math.round(r * Math.sqrt(1 - ((y + 0.5) / 6) ** 2)));
    box(g, O, 8 - w - 1, 8 + y, w * 2 + 2, 1);
    if (y === -6 || y === 5) continue;
    box(g, "#ffd23f", 8 - w, 8 + y, w * 2, 1);
    if (w > 1) {
      box(g, "#fff3a8", 8 - w, 8 + y, 1, 1);
      box(g, "#e8941f", 7 + w, 8 + y, 1, 1);
    }
  }
  if (r > 3) box(g, "#e8941f", 7, 5, 2, 6);
}

function flag(g: G, up: boolean) {
  box(g, O, 3, 2, 4, 22);
  box(g, "#c9d2ee", 4, 3, 2, 20);
  box(g, O, 2, 0, 6, 4);
  box(g, up ? "#9dfcea" : "#8491c0", 3, 1, 4, 2);
  const y = up ? 4 : 14;
  const color = up ? "#2fe6b0" : "#8491c0";
  for (let i = 0; i < 8; i++) {
    const len = 9 - Math.abs(i - 3.5) * 2;
    box(g, O, 6, y + i, Math.round(len) + 1, 1);
    if (i > 0 && i < 7) box(g, color, 6, y + i, Math.round(len), 1);
  }
  box(g, O, 1, 22, 8, 2);
}

/** copia un dibujo de píxeles con su esquina en (x, y) */
const stamp = (g: G, p: Pix, x = 0, y = 0, flip = false) => g.drawImage(p.canvas(flip), x, y);

/** miniatura: dibujo centrado en un cuadro */
function icon(p: Pix): HTMLCanvasElement {
  const side = Math.max(16, p.w, p.h);
  return make(side, side, (g) => stamp(g, p, (side - p.w) >> 1, (side - p.h) >> 1));
}

/** flechas de recorrido para las miniaturas, en los dos bordes */
function arrows(g: G, vertical: boolean, side: number) {
  const mid = side >> 1;
  for (let i = 0; i < 4; i++)
    for (const a of [i, side - 1 - i]) {
      if (vertical) box(g, "#ffffff", mid - i - 1, a, i * 2 + 2, 1);
      else box(g, "#ffffff", a, mid - i - 1, 1, i * 2 + 2);
    }
}

function moving(up: boolean): HTMLCanvasElement {
  const p = platformPix(up, 0);
  return make(32, 32, (g) => {
    stamp(g, p, 0, 11);
    if (up) arrows(g, true, 32);
    else {
      for (let i = 0; i < 4; i++) for (const x of [i + 2, 29 - i]) box(g, "#ffffff", x, 26 - i, 1, i * 2 + 1);
      box(g, "#ffffff", 6, 26, 20, 1);
    }
  });
}

function saw(vertical: boolean): HTMLCanvasElement {
  return make(26, 26, (g) => {
    stamp(g, sawPix(0), 4, 4);
    arrows(g, vertical, 26);
  });
}

type GateTone = [light: string, color: string, dark: string];
const GATE_ON: GateTone = ["#ffb8f4", "#d04dff", "#74209c"];
const GATE_OFF: GateTone = ["#b8fff8", "#2ec8d8", "#14687c"];

function gate(g: G, [light, color, dark]: GateTone, solid: boolean, round: boolean) {
  if (!solid) {
    // fantasma: solo el borde punteado
    for (let i = 0; i < 16; i += 4)
      for (const [x, y, w, h] of [[i, 0, 3, 1], [i, 15, 3, 1], [0, i, 1, 3], [15, i, 1, 3]]) box(g, color, x, y, w, h);
    box(g, color, 7, 7, 2, 2);
    return;
  }
  box(g, O, 0, 0, 16, 16);
  box(g, color, 1, 1, 14, 14);
  box(g, light, 1, 1, 14, 1);
  box(g, light, 1, 1, 1, 14);
  box(g, dark, 1, 14, 14, 1);
  box(g, dark, 14, 2, 1, 13);
  box(g, dark, 4, 4, 8, 8);
  // círculo o rombo, para distinguirlos sin color
  (round ? [4, 6, 6, 6, 6, 4] : [2, 4, 6, 6, 4, 2]).forEach((w, i) => box(g, light, 8 - w / 2, 5 + i, w, 1));
}

/** state: 0 magenta arriba, 1 celeste arriba (invertido), 2 hundido */
function button(g: G, state: number) {
  const [light, color, dark] = state === 1 ? GATE_OFF : GATE_ON;
  const top = state === 2 ? 10 : 7;
  box(g, O, 3, top, 10, 13 - top);
  box(g, color, 4, top + 1, 8, 12 - top);
  box(g, light, 5, top + 1, 5, 1);
  box(g, dark, 4, 11, 8, 1);
  box(g, O, 1, 12, 14, 4);
  box(g, "#8b9bda", 2, 13, 12, 1);
  box(g, "#57679f", 2, 14, 12, 1);
}

const STAR = [
  ".......oo.......",
  "......oyyo......",
  "......oyyo......",
  ".....oywyyo.....",
  "oooooywyyyyooooo",
  "oyyyyywyyyyyyYYo",
  ".oyyyyyyyyyyYYo.",
  "..oyyyyyyyyYYo..",
  "...oyyyyyyYYo...",
  "...oyyyyyyyYo...",
  "..oyyyyYYyyYYo..",
  "..oyyYYooYYyYo..",
  ".oyYYoo..ooYYYo.",
  ".oooo......oooo.",
];

/* azar fijo: la ciudad sale siempre igual */
function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

interface Style {
  seed: number;
  depth: number;
  base: string;
  edge: string;
  minH: number;
  maxH: number;
  minW: number;
  maxW: number;
  windows: string[];
  lit: number;
  neon: boolean;
}

const LAYERS: Style[] = [
  { seed: 7, depth: 0.1, base: "#233a80", edge: "#2d4a99", minH: 80, maxH: 170, minW: 18, maxW: 38, windows: ["#4a6ac0"], lit: 0.14, neon: false },
  { seed: 23, depth: 0.22, base: "#1a2a66", edge: "#2a4290", minH: 55, maxH: 125, minW: 26, maxW: 52, windows: ["#4f9fe0", "#7a68d0"], lit: 0.17, neon: true },
  { seed: 51, depth: 0.4, base: "#111a45", edge: "#22346f", minH: 25, maxH: 70, minW: 30, maxW: 64, windows: ["#3a8ac8", "#a05ac0"], lit: 0.1, neon: true },
];

function city(s: Style, stars: boolean): Layer {
  const img = make(BG_W, BG_H, (g) => {
    const rnd = seeded(s.seed);
    const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
    if (stars) {
      for (let i = 0; i < 90; i++) box(g, rnd() < 0.2 ? "#e8f4ff" : "#7fa4e8", int(0, BG_W - 1), int(0, 150), 1, 1);
      // luna con anillo
      for (let y = -13; y <= 13; y++) {
        const w = Math.round(Math.sqrt(13 * 13 - y * y));
        box(g, "#bfe6ff", 380 - w, 46 + y, w * 2, 1);
      }
      box(g, "#8fc4f0", 374, 41, 6, 4);
      box(g, "#8fc4f0", 384, 51, 4, 3);
      box(g, "#6ae0ff", 360, 49, 40, 1);
    }
    for (let x = 0; x < BG_W; ) {
      const w = Math.min(int(s.minW, s.maxW), BG_W - x);
      const h = int(s.minH, s.maxH);
      const top = BG_H - h;
      box(g, s.base, x, top, w, h);
      box(g, s.edge, x, top, w, 2);
      box(g, s.edge, x, top, 2, h);
      const roof = rnd();
      if (roof < 0.3 && w > 14) {
        // antena
        box(g, s.edge, x + (w >> 1), top - 16, 1, 16);
        box(g, "#ff5f8f", x + (w >> 1), top - 17, 1, 2);
      } else if (roof < 0.55 && w > 20) {
        box(g, s.base, x + 6, top - 8, w - 12, 8);
        box(g, s.edge, x + 6, top - 8, w - 12, 2);
      }
      for (let wy = top + 7; wy < BG_H - 4; wy += 7)
        for (let wx = x + 5; wx < x + w - 5; wx += 6) if (rnd() < s.lit) box(g, s.windows[int(0, s.windows.length - 1)], wx, wy, 2, 3);
      if (s.neon && w > 24 && rnd() < 0.45) {
        const color = rnd() < 0.5 ? "#35d6f5" : "#e05ad8";
        if (rnd() < 0.5) box(g, color, x + 3, top + 4, w - 6, 1);
        else box(g, color, x + w - 5, top + 8, 2, int(14, 26));
      }
      x += w + (rnd() < 0.2 ? int(2, 8) : 0);
    }
  });
  return { img, base: s.base, depth: s.depth };
}

/** disco con sombra del lado derecho */
function planet(g: G, cx: number, cy: number, r: number, light: string, color: string, dark: string) {
  for (let y = -r; y <= r; y++) {
    const w = Math.round(Math.sqrt(r * r - y * y));
    box(g, color, cx - w, cy + y, w * 2, 1);
    box(g, dark, cx + Math.round(w * 0.45), cy + y, w - Math.round(w * 0.45), 1);
    if (y < -r / 3) box(g, light, cx - w + 2, cy + y, Math.max(0, w - 3), 1);
  }
}

/** pico: triángulo que sube desde abajo (dir 1) o cuelga desde arriba (dir -1) */
function peak(g: G, color: string, light: string, x: number, from: number, half: number, h: number, dir: number) {
  for (let i = 0; i < h; i++) {
    const w = Math.max(1, Math.round(half * (1 - i / h)));
    const y = dir > 0 ? from - i : from + i;
    // lo que se sale por un borde entra por el otro: la tira se repite sin corte
    for (const off of [0, -BG_W, BG_W]) {
      box(g, color, x - w + off, y, w * 2, 1);
      box(g, light, x - w + off, y, 1, 1);
    }
  }
}

function gemCluster(g: G, rnd: () => number, x: number, y: number, [light, color, dark]: KeyTone, size: number) {
  for (let i = -1; i <= 1; i++) {
    const h = Math.round(size * (i ? 0.55 : 1) * (0.8 + rnd() * 0.4));
    const cx = x + i * 4;
    for (let k = 0; k < h; k++) {
      const w = k > h - 4 ? 1 : 2;
      box(g, color, cx - w + Math.round((i * k) / 5), y - k, w, 1);
      box(g, dark, cx + Math.round((i * k) / 5), y - k, w, 1);
    }
    box(g, light, cx - 1 + Math.round((i * h) / 5), y - h, 2, 3);
  }
}

interface Cave {
  seed: number;
  depth: number;
  color: string;
  light: string;
  hang: number;
  rise: number;
  crystals: number;
  tones: KeyTone[];
}

const CAVES: Cave[] = [
  { seed: 11, depth: 0.1, color: "#3a2458", light: "#4a3070", hang: 90, rise: 110, crystals: 5, tones: [["#b8a0f0", "#7a5cc0", "#5a409c"]] },
  { seed: 29, depth: 0.22, color: "#28183e", light: "#3c2658", hang: 62, rise: 76, crystals: 6, tones: [["#c8fff0", "#38c8b0", "#1f8a88"], ["#ffd0f4", "#d860c0", "#98388c"]] },
  { seed: 47, depth: 0.4, color: "#180d28", light: "#2a1a42", hang: 36, rise: 42, crystals: 4, tones: [["#a8f0e0", "#2a9c90", "#176468"]] },
];

function cave(s: Cave, i: number): Layer {
  const img = make(BG_W, BG_H, (g) => {
    const rnd = seeded(s.seed);
    const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
    // alto como para que los cristales asomen por encima del suelo del nivel
    const floor = BG_H - 40 - (2 - i) * 18;
    box(g, s.color, 0, floor, BG_W, BG_H - floor);
    box(g, s.color, 0, 0, BG_W, 8 + (2 - i) * 4);
    for (let x = 0; x < BG_W; x += int(34, 64)) {
      peak(g, s.color, s.light, x, floor, int(10, 28), int(s.rise >> 1, s.rise), 1);
      peak(g, s.color, s.light, x + int(10, 30), 8, int(7, 18), int(s.hang >> 1, s.hang), -1);
    }
    for (let n = 0; n < s.crystals; n++)
      gemCluster(g, rnd, Math.round(((n + rnd() * 0.6) / s.crystals) * (BG_W - 40)) + 16, floor + 4, s.tones[int(0, s.tones.length - 1)], int(16, 30));
    // polvo brillante
    for (let n = 0; n < 40 - i * 12; n++) box(g, i ? "#7ae8d8" : "#a890e8", int(0, BG_W - 1), int(30, floor - 10), 1, 1);
  });
  return { img, base: s.color, ceil: s.color, depth: s.depth };
}

/** estrellas y planetas: no sigue ni arriba ni abajo, el cielo es casi negro */
function deepSpace(): Layer {
  const img = make(BG_W, BG_H, (g) => {
    const rnd = seeded(5);
    const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
    for (let n = 0; n < 190; n++) box(g, rnd() < 0.2 ? "#ffffff" : rnd() < 0.5 ? "#8c9cd8" : "#525c98", int(0, BG_W - 1), int(0, BG_H - 1), 1, 1);
    for (let n = 0; n < 9; n++) {
      const x = int(4, BG_W - 4);
      const y = int(8, 190);
      box(g, "#cfe0ff", x - 2, y, 5, 1);
      box(g, "#cfe0ff", x, y - 2, 1, 5);
    }
    // planeta con anillo
    planet(g, 350, 78, 34, "#ffd9a0", "#e8935a", "#a8546a");
    box(g, "#c8705a", 320, 88, 56, 3);
    box(g, "#f4b478", 324, 66, 50, 2);
    for (let x = -56; x <= 56; x++) {
      const y = Math.round(78 + x * 0.12 + Math.sqrt(1 - (x / 56) ** 2) * 9);
      box(g, "#f8e0b0", 350 + x, y, 1, 2);
      box(g, "#b08a90", 350 + x, y + 2, 1, 1);
    }
    planet(g, 96, 52, 13, "#d8f4ff", "#7ac0e8", "#40689c");
    planet(g, 190, 128, 5, "#e8d8ff", "#9c80d8", "#5c4890");
  });
  return { img, base: "", depth: 0.06 };
}

/** paneles solares, módulos y vigas de la estación */
function trusses(): Layer {
  const img = make(BG_W, BG_H, (g) => {
    const beam = "#232c52";
    const edge = "#3a4678";
    const top = 196;
    for (let x = 0; x < BG_W; x += 16)
      for (let k = 0; k < 16; k++) {
        box(g, beam, x + k, top + k, 2, 1);
        box(g, beam, x + 15 - k, top + k, 2, 1);
      }
    box(g, edge, 0, top - 3, BG_W, 3);
    box(g, edge, 0, top + 16, BG_W, 3);
    box(g, beam, 0, 232, BG_W, BG_H - 232);
    for (const x of [40, 280]) {
      box(g, edge, x + 38, 130, 3, top - 130);
      box(g, edge, x, 144, 80, 2);
      for (const side of [0, 46]) {
        box(g, edge, x + side, 134, 34, 22);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) box(g, "#2c4c94", x + side + 2 + i * 8, 136 + j * 10, 6, 8);
      }
      box(g, "#ff5f6f", x + 38, 128, 3, 3);
    }
    for (const x of [170, 420]) {
      planet(g, x, 172, 24, "#5a6aa8", "#3a4678", "#232c52");
      box(g, "#7ae8ff", x - 14, 166, 28, 3);
      box(g, edge, x - 32, 178, 64, 4);
    }
  });
  return { img, base: "#232c52", depth: 0.2 };
}

/** el casco de la estación, bien cerca, con ventanas */
function hull(): Layer {
  const img = make(BG_W, BG_H, (g) => {
    const rnd = seeded(77);
    const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
    for (let x = 0; x < BG_W; x += 60) {
      const h = int(52, 84);
      const top = BG_H - h;
      box(g, "#141a36", x, top, 60, h);
      box(g, "#34406c", x, top, 60, 3);
      box(g, "#0c1026", x, top, 2, h);
      for (let wx = x + 10; wx < x + 50; wx += 13) {
        box(g, "#34406c", wx, top + 10, 8, 8);
        box(g, rnd() < 0.5 ? "#ffd880" : "#2a6c9c", wx + 1, top + 11, 6, 6);
      }
      if (rnd() < 0.5) {
        box(g, "#34406c", x + 28, top - 14, 2, 14);
        box(g, "#34406c", x + 20, top - 16, 18, 3);
      }
    }
    box(g, "#34406c", 0, BG_H - 12, BG_W, 3);
  });
  return { img, base: "#141a36", depth: 0.4 };
}

/* ---------- hielo ---------- */

/** montaña con la punta nevada; se repite sin corte */
function mountain(g: G, rnd: () => number, x: number, base: number, half: number, h: number, [snow, face, shade]: KeyTone) {
  const cap = Math.round(h * 0.34);
  for (let i = 0; i < h; i++) {
    const w = Math.round((half * (i + 1)) / h);
    const y = base - h + i;
    const ridge = Math.round(Math.sin(i * 0.3) * 2);
    for (const off of [0, -BG_W, BG_W]) {
      box(g, i < cap ? snow : face, x - w + off, y, w * 2, 1);
      box(g, i < cap ? "#a4c4ec" : shade, x + off + ridge, y, Math.max(0, w - ridge), 1);
    }
  }
  // lenguas de nieve que bajan
  for (let n = 0; n < 5; n++) {
    const dx = Math.round(((n - 2) / 2.5) * half * 0.3);
    const len = 4 + Math.floor(rnd() * 12);
    for (let i = 0; i < len; i++) {
      const w = Math.max(1, Math.round((3 * (len - i)) / len));
      for (const off of [0, -BG_W, BG_W]) box(g, dx > 0 ? "#a4c4ec" : snow, x + dx - (w >> 1) + off, base - h + cap + i - 1, w, 1);
    }
  }
}

function ridge(seed: number, depth: number, tones: KeyTone, low: number, minH: number, maxH: number, stars: boolean): Layer {
  const img = make(BG_W, BG_H, (g) => {
    const rnd = seeded(seed);
    const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
    if (stars) for (let i = 0; i < 80; i++) box(g, rnd() < 0.25 ? "#ffffff" : "#8cc0e0", int(0, BG_W - 1), int(0, 110), 1, 1);
    for (let x = 20; x < BG_W - 20; x += int(70, 110)) mountain(g, rnd, x, low, int(56, 96), int(minH, maxH), tones);
    box(g, tones[1], 0, low, BG_W, BG_H - low);
    for (let x = 0; x < BG_W; x += 2) box(g, tones[1], x, low - 1 - Math.round(Math.abs(Math.sin((x / BG_W) * Math.PI * 9)) * 5), 2, 7);
  });
  return { img, base: tones[1], depth };
}

/** pinos nevados y lomas */
function pines(): Layer {
  const img = make(BG_W, BG_H, (g) => {
    const rnd = seeded(91);
    const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
    const tree = "#16405c";
    for (let x = 10; x < BG_W - 14; x += int(12, 34)) {
      const h = int(26, 56);
      const base = BG_H - 34 + int(-4, 6);
      for (let i = 0; i < h; i++) {
        const w = 1 + Math.round(((i % 12) + i * 0.5) * 0.4);
        box(g, tree, x - w, base - h + i, w * 2, 1);
        if (i % 12 < 2) box(g, "#b4d8f0", x - w, base - h + i, w, 1);
      }
      box(g, tree, x - 1, base, 3, 8);
    }
    for (let x = 0; x < BG_W; x++) {
      const y = BG_H - 30 + Math.round(Math.sin((x / BG_W) * Math.PI * 6) * 6);
      box(g, "#8cb8dc", x, y, 1, 2);
      box(g, "#4a7ca4", x, y + 2, 1, BG_H - y);
    }
  });
  return { img, base: "#4a7ca4", depth: 0.42 };
}

/** cortina de aurora: columnas de luz que se apagan hacia arriba; se repite sin corte */
function aurora(color: string, y0: number, waves: number, phase: number): HTMLCanvasElement {
  return make(BG_W, 170, (g) => {
    g.fillStyle = color;
    for (let x = 0; x < BG_W; x += 2) {
      const a = (x / BG_W) * Math.PI * 2;
      const bottom = y0 + Math.round(Math.sin(a * waves + phase) * 18 + Math.sin(a * 5 + phase * 2) * 7);
      const h = 44 + Math.round(Math.sin(a * 11 + phase) * 16);
      for (let k = 0; k < 6; k++) {
        g.globalAlpha = (0.5 - k * 0.08) * [1, 0.45, 0.8, 0.3, 0.65][((x >> 1) * 3) % 5];
        g.fillRect(x, bottom - Math.round(((k + 1) * h) / 6), 2, Math.ceil(h / 6));
      }
      g.globalAlpha = 0.85;
      g.fillRect(x, bottom - 2, 2, 2);
    }
    g.globalAlpha = 1;
  });
}

/* ---------- ultra: la megaciudad del final ---------- */

/** sol de energía rayado, anillos orbitales y agujas lejanas */
function nexus(): Layer {
  const img = make(BG_W, BG_H, (g) => {
    const rnd = seeded(303);
    const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
    for (let i = 0; i < 150; i++) box(g, rnd() < 0.2 ? "#ffffff" : rnd() < 0.5 ? "#9c7cf0" : "#4dd8e8", int(0, BG_W - 1), int(0, 150), 1, 1);
    const cx = 240;
    const cy = 112;
    const r = 66;
    const bands = ["#fff6b0", "#ffd23f", "#ff9a4a", "#ff5a7a", "#ff2ea8", "#c01cc0"];
    for (let y = -r; y <= r; y++) {
      // cortes cada vez más anchos hacia abajo
      if (y > 0 && y % 9 < 1 + y / 16) continue;
      const w = Math.round(Math.sqrt(r * r - y * y));
      box(g, bands[Math.min(5, Math.floor(((y + r) / (r * 2)) * 6))], cx - w, cy + y, w * 2, 1);
    }
    for (const [rx, ry, tilt, color] of [[122, 24, -0.16, "#4dfff0"], [100, 15, 0.2, "#b06bff"]] as const)
      for (let a = 0; a < 720; a++) {
        const t = (a / 720) * Math.PI * 2;
        const x = Math.round(cx + Math.cos(t) * rx);
        const y = Math.round(cy + Math.sin(t) * ry + Math.cos(t) * rx * tilt);
        if (Math.sin(t) < 0 && Math.hypot(x - cx, y - cy) < r) continue;
        box(g, color, x, y, 1, 2);
        if (a % 90 === 0) box(g, "#ffffff", x - 1, y - 1, 3, 4);
      }
    for (let x = 8; x < BG_W - 12; x += int(14, 30)) {
      const h = int(40, 90) + (Math.abs(x - cx) > 90 ? 40 : 0);
      const w = int(6, 12);
      for (let i = 0; i < h; i++) {
        const ww = Math.max(1, Math.round(w * Math.min(1, 0.25 + i / h)));
        box(g, "#2a0c55", x - (ww >> 1), BG_H - 76 - h + i, ww, 1);
        box(g, "#7a30b8", x - (ww >> 1), BG_H - 76 - h + i, 1, 1);
      }
      box(g, rnd() < 0.5 ? "#4dfff0" : "#ff4dd8", x, BG_H - 80 - h, 1, 4);
      for (let y = BG_H - 66 - h; y < BG_H - 76; y += int(7, 14)) box(g, "#a860e8", x, y, 1, 2);
    }
    box(g, "#2a0c55", 0, BG_H - 76, BG_W, 76);
    box(g, "#ff4dd8", 0, BG_H - 76, BG_W, 1);
  });
  return { img, base: "#2a0c55", depth: 0.04 };
}

/** megaestructuras: torres con tiras de neón, puentes de luz y anillos que flotan */
function megacity(): Layer {
  const img = make(BG_W, BG_H, (g) => {
    const rnd = seeded(404);
    const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
    const neon = ["#4dfff0", "#ff4dd8", "#ffd23f", "#8a7cff"];
    const body = "#1c0c4a";
    // puentes por detrás de las torres
    for (const [y, color] of [[150, "#4dfff0"], [186, "#ff4dd8"]] as const) {
      box(g, body, 0, y, BG_W, 6);
      box(g, color, 0, y, BG_W, 1);
      for (let x = 0; x < BG_W; x += 12) box(g, color, x, y + 3, 5, 1);
    }
    [30, 112, 196, 300, 372, 444].forEach((x, i) => {
      const color = neon[i % 4];
      const h = [196, 128, 104, 142, 224, 118][i];
      const w = [54, 40, 62, 46, 48, 56][i];
      const top = BG_H - h;
      for (let y = top; y < BG_H; y++) {
        // forma escalonada que se ensancha
        const k = (y - top) / h;
        const ww = Math.round(w * (k < 0.12 ? 0.35 + k * 2 : k < 0.5 ? 0.62 : k < 0.75 ? 0.8 : 1));
        box(g, body, x - (ww >> 1), y, ww, 1);
        // cara iluminada y cara en sombra
        box(g, "#3a2288", x - (ww >> 1), y, ww >> 2, 1);
        box(g, "#2a1668", x - (ww >> 2), y, ww >> 2, 1);
        box(g, "#100630", x + (ww >> 1) - (ww >> 3), y, ww >> 3, 1);
        box(g, color, x - (ww >> 1), y, 2, 1);
        box(g, color, x + (ww >> 1) - 1, y, 1, 1);
        box(g, color, x, y, 2, 1);
        if ((y - top) % 11 === 0) box(g, color, x - (ww >> 1), y, ww, 1);
        else if ((y - top) % 11 === 5)
          for (let wx = x - (ww >> 1) + 4; wx < x + (ww >> 1) - 4; wx += 5) if (rnd() < 0.4) box(g, neon[int(0, 3)], wx, y, 2, 2);
      }
      box(g, color, x, top - 22, 2, 22);
      box(g, "#ffffff", x - 1, top - 24, 4, 3);
      // anillo flotando alrededor de la punta
      if (i % 2 === 0)
        for (let a = 0; a < 200; a++) {
          const t = (a / 200) * Math.PI * 2;
          const rx = Math.round(x + Math.cos(t) * w * 0.62);
          const ry = Math.round(top + 6 + Math.sin(t) * 6);
          if (Math.sin(t) > 0 || Math.abs(rx - x) > w * 0.24) box(g, a % 25 < 18 ? color : "#ffffff", rx, ry, 1, 2);
        }
    });
  });
  return { img, base: "#180a3a", depth: 0.16 };
}

/** arquitectura cercana, oscura para que el juego resalte */
function foundry(): Layer {
  const img = make(BG_W, BG_H, (g) => {
    const rnd = seeded(505);
    const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
    for (let x = 0; x < BG_W; x += 80) {
      const h = int(26, 50);
      const top = BG_H - h;
      const color = x % 160 ? "#3aa8c0" : "#a8389c";
      box(g, "#0b0420", x, top, 62, h);
      box(g, color, x + 8, top, 46, 2);
      for (let i = 0; i < 8; i++) box(g, color, x + i, top + 7 - i, 1, 1);
      for (let y = top + 10; y < BG_H - 6; y += 9) box(g, "#26124c", x + 6, y, 50, 3);
      box(g, color, x + int(14, 40), top + 10, 8, 3);
      // arco de energía entre bloques
      box(g, "#0b0420", x + 62, top + 16, 18, 6);
      box(g, color, x + 62, top + 18, 18, 1);
    }
    box(g, "#0b0420", 0, BG_H - 14, BG_W, 14);
    box(g, "#7a30b8", 0, BG_H - 14, BG_W, 1);
  });
  return { img, base: "#0b0420", depth: 0.4 };
}

/** holograma que gira: planeta de líneas sobre su proyector (8 cuadros) */
function hologram(f: number): HTMLCanvasElement {
  return make(48, 64, (g) => {
    const dot = (x: number, y: number, color = "#4dfff0") => box(g, color, Math.round(x), Math.round(y), 1, 1);
    g.globalAlpha = 0.16;
    for (let y = 40; y < 62; y++) box(g, "#4dfff0", 24 - Math.round((62 - y) * 0.8) - 3, y, Math.round((62 - y) * 1.6) + 6, 1);
    g.globalAlpha = 1;
    for (let m = 0; m < 4; m++) {
      const k = Math.cos((m / 4 + f / 32) * Math.PI);
      for (let a = 0; a < 90; a++) dot(24 + Math.cos((a / 90) * Math.PI * 2) * 17 * k, 22 + Math.sin((a / 90) * Math.PI * 2) * 17);
    }
    for (const y of [-9, 0, 9]) {
      const rx = Math.sqrt(17 * 17 - y * y);
      for (let a = 0; a < 90; a++) dot(24 + Math.cos((a / 90) * Math.PI * 2) * rx, 22 + y + Math.sin((a / 90) * Math.PI * 2) * 2);
    }
    for (let a = 0; a < 120; a++) {
      const t = (a / 120) * Math.PI * 2;
      if ((a + f * 5) % 40 < 26) dot(24 + Math.cos(t) * 23, 22 + Math.sin(t) * 7 - Math.cos(t) * 5, "#ff4dd8");
    }
    box(g, "#4dfff0", 18, 62, 12, 2);
  });
}

export async function loadArt(): Promise<Art> {
  const tile = (paint: (g: G) => void) => make(16, 16, paint);
  const frames = (n: number, paint: (g: G, f: number) => void) => Array.from({ length: n }, (_, f) => tile((g) => paint(g, f)));
  const terrain = (c: Ground, top = groundTop): Terrain => ({
    ground: tile((g) => soil(g, c)),
    groundTop: tile((g) => top(g, c)),
    rock: tile((g) => rock(g, c)),
    platform: tile((g) => platform(g, c)),
  });
  const town = terrain(GROUNDS.city);
  const spikesImg = tile(spikes);
  const springs = [false, true].map((down) => tile((g) => spring(g, down)));
  const coins = [5, 3, 1, 3].map((r) => tile((g) => coin(g, r)));
  const flags = [false, true].map((up) => make(16, 24, (g) => flag(g, up)));
  const goal = tile((g) => grid(g, STAR, { o: O, y: "#ffd23f", Y: "#f0a020", w: "#fff6c0" }, 0, 1));
  const [keyRed, keyBlue, keyYellow] = KEY_TONES.map((t) => [tile((g) => key(g, t))]);
  const [doorRed, doorBlue, doorYellow] = KEY_TONES.map((t) => [tile((g) => door(g, t))]);
  const [portalCyan, portalOrange, portalGreen, portalViolet] = PORTAL_TONES.map((t) => Array.from({ length: 8 }, (_, f) => make(16, 24, (g) => portal(g, f, t))));
  const gates = {
    on: [true, false].map((solid) => tile((g) => gate(g, GATE_ON, solid, true))),
    off: [true, false].map((solid) => tile((g) => gate(g, GATE_OFF, solid, false))),
  };
  const buttons = [0, 1, 2].map((n) => tile((g) => button(g, n)));
  const cannon = cannonPix();
  const spaceBack: Backdrop = { sky: ["#02030c", "#0a0e2a", "#1c1c4c"], layers: [deepSpace(), trusses(), hull()] };
  const tiles: Art["tiles"] = {
    movingH: [moving(false)],
    movingV: [moving(true)],
    sawH: [saw(false)],
    sawV: [saw(true)],
    laser: [tile((g) => stamp(g, emitterPix()))],
    cannonL: [tile((g) => stamp(g, cannon, 0, 0, true))],
    cannonR: [tile((g) => stamp(g, cannon))],
    button: [buttons[0]],
    blockOn: [gates.on[0]],
    blockOff: [gates.off[1]],
    walker: [icon(walkerPix(0))],
    flyer: [icon(flyerPix(1))],
    jumper: [icon(jumperPix(0))],
    bossDrone: [icon(bossPix("drone"))],
    bossGolem: [icon(bossPix("golem"))],
    bossYeti: [icon(bossPix("yeti"))],
    bossOctopus: [icon(bossPix("octopus"))],
    bossCore: [icon(bossPix("core"))],
    ground: [town.groundTop],
    rock: [town.rock],
    platform: [town.platform],
    ice: [tile(ice)],
    mud: [tile(mud)],
    conveyorL: frames(4, (g, f) => conveyor(g, f, -1)),
    conveyorR: frames(4, (g, f) => conveyor(g, f, 1)),
    fan: frames(4, fan),
    spikes: [spikesImg],
    lava: frames(8, (g, f) => lava(g, f, true)),
    spring: springs,
    coin: coins,
    gem: [tile((g) => grid(g, GEM, { o: O, w: "#ffe0ff", p: "#e05cff", P: "#a838d0", q: "#74209c" }, 0, 3))],
    life: [tile((g) => grid(g, HEART, { o: O, p: "#ff6a9c", P: "#c83670", w: "#ffffff" }, 1, 2))],
    keyRed, keyBlue, keyYellow, doorRed, doorBlue, doorYellow,
    checkpoint: flags,
    start: [flags[0]],
    goal: [goal],
    portalCyan, portalOrange, portalGreen, portalViolet,
    plant: [tile(plant)],
    lamp: [tile(lamp)],
    antenna: [true, false].map((on) => tile((g) => antenna(g, on))),
    crystal: [tile(crystal)],
  };
  return {
    ground: town.ground,
    groundTop: town.groundTop,
    rock: town.rock,
    platform: town.platform,
    spikes: spikesImg,
    spring: springs,
    coin: coins,
    flag: flags,
    goal,
    tiles,
    gates,
    button: buttons,
    lavaDeep: frames(8, (g, f) => lava(g, f, false)),
    terrain: { city: town, cave: terrain(GROUNDS.cave), space: terrain(GROUNDS.space), ice: terrain(GROUNDS.ice, snowTop), ultra: terrain(GROUNDS.ultra, ultraTop) },
    backdrops: {
      city: { sky: ["#0a1240", "#1d3a8f", "#3f7fd0"], layers: LAYERS.map((s, i) => city(s, i === 0)) },
      cave: { sky: ["#140a24", "#2c1848", "#4a2c6c"], layers: CAVES.map(cave) },
      space: spaceBack,
      ice: {
        sky: ["#061438", "#14507a", "#9cd4e8"],
        layers: [
          ridge(61, 0.07, ["#d8ecff", "#4a78b0", "#3a609c"], 214, 80, 140, true),
          ridge(87, 0.2, ["#f4fbff", "#2f5c88", "#244a74"], 232, 55, 100, false),
          pines(),
        ],
        fx: "snow",
        props: [aurora("#4dffb0", 96, 2, 0.4), aurora("#8a7cff", 74, 3, 2.1)],
      },
      ultra: {
        sky: ["#05010f", "#1c0648", "#7a1478"],
        layers: [nexus(), megacity(), foundry()],
        fx: "ultra",
        props: Array.from({ length: 8 }, (_, f) => hologram(f)),
      },
    },
  };
}
