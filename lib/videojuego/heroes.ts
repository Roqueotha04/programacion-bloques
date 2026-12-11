/* Personajes en pixel-art de perfil (miran a la derecha; se espejan al dibujar).
   Cada cuadro de 24x32 se arma con partes: cabeza y torso dibujados en texto, brazos y piernas
   como poses (puntos) y extras propios (cola, capa, pañuelo...). Nada de DOM al importar. */
import type { HeroId, Look } from "./types";

export type HeroFrame =
  | "idle" | "idle2" | "blink"
  | "walk1" | "walk2" | "walk3" | "walk4"
  | "run1" | "run2" | "run3" | "run4" | "run5" | "run6"
  | "jump" | "fall" | "skid" | "slide" | "hurt" | "win"
  | "dash" | "wall" | "pound" | "glide";

export const HERO_W = 24;
export const HERO_H = 32;
export const FRAMES: HeroFrame[] = [
  "idle", "idle2", "blink", "walk1", "walk2", "walk3", "walk4",
  "run1", "run2", "run3", "run4", "run5", "run6", "jump", "fall", "skid", "slide", "hurt", "win",
  "dash", "wall", "pound", "glide",
];

/** los tres colores que después podrá cambiar cada alumno */
export interface HeroColors {
  main: string;
  secondary: string;
  detail: string;
}

type Eyes = "open" | "blink" | "hurt" | "happy";
/** codo y mano desde el hombro, o rodilla y tobillo desde la cadera */
type Limb = readonly [number, number, number, number];

interface Hero {
  name: string;
  colors: HeroColors;
  /** colores fijos propios: letra -> color */
  extra: Record<string, string>;
  /** sin contorno (se agrega solo); mira a la derecha */
  head: string[];
  /** dónde van los ojos dentro de la cabeza (esquina de arriba) */
  eyes: [number, number][];
  /** ancho de cada ojo */
  eyeW: number;
  /** color del ojo y de su brillo */
  eye: [string, string];
  /** 8 filas x 8 columnas */
  torso: string[];
  /** letras de brazo, mano, pierna y calzado; [adelante, atrás] */
  arm: [string, string];
  hand: [string, string];
  leg: [string, string];
  boot: [string, string];
  /** cosas detrás del cuerpo; wave = 0..3 */
  behind?: (p: Pen, x: number, y: number, wave: number, fly: number) => void;
}

/* Letras: o contorno · M n m = principal (base, luz, sombra) · S t s = secundario · D u d = detalle
   w blanco · e ojo · . vacío. El resto son colores fijos de cada personaje. */
const FIXED: Record<string, string> = { o: "#12142b", e: "#12142b", w: "#ffffff" };

/** lienzo de letras */
class Pen {
  g: string[][] = Array.from({ length: HERO_H }, () => Array<string>(HERO_W).fill("."));
  set(x: number, y: number, c: string) {
    if (x >= 0 && y >= 0 && x < HERO_W && y < HERO_H && c !== ".") this.g[y][x] = c;
  }
  rect(x: number, y: number, w: number, h: number, c: string) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  }
  art(rows: string[], x: number, y: number) {
    rows.forEach((r, j) => {
      for (let i = 0; i < r.length; i++) this.set(x + i, y + j, r[i]);
    });
  }
  /** línea gruesa (pincel cuadrado de lado t) */
  line(x0: number, y0: number, x1: number, y1: number, t: number, c: string) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.rect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), t, t, c);
  }
  /** apoya otra capa encima, rodeada de contorno */
  layer(paint: (p: Pen) => void) {
    const p = new Pen();
    paint(p);
    const on = (x: number, y: number) => y >= 0 && y < HERO_H && x >= 0 && x < HERO_W && p.g[y][x] !== ".";
    for (let y = 0; y < HERO_H; y++)
      for (let x = 0; x < HERO_W; x++)
        if (p.g[y][x] !== ".") this.g[y][x] = p.g[y][x];
        else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) this.g[y][x] = "o";
  }
}

/** cinta que ondea hacia atrás: de (x, y) hacia la izquierda */
function ribbon(p: Pen, x: number, y: number, len: number, thick: number, wave: number, fly: number, c: string, shade: string) {
  for (let i = 0; i < len; i++) {
    // quieta cae; corriendo vuela casi horizontal
    const drop = Math.round((i * (3 - fly)) / 4);
    const dy = drop + Math.round(Math.sin((i + wave * 1.6) * 1.1) * (i > 1 ? 0.8 : 0)) - (fly > 3 ? i >> 2 : 0);
    p.rect(x - i, y + dy, 1, thick, c);
    p.set(x - i, y + dy + thick - 1, shade);
  }
}

const DEFS: Record<HeroId, Hero> = {
  explorer: {
    name: "Exploradora",
    colors: { main: "#1fb5a8", secondary: "#e8b04a", detail: "#e8483f" },
    extra: { k: "#ffd0a6", j: "#e39a76", h: "#a8552c", i: "#7a3820", b: "#9a6238", c: "#6e4126" },
    head: [
      "....tttSS.......",
      "...tSSSSSSs.....",
      "...tSSSSSSSs....",
      "...DuDDDDDDd....",
      "tttSSSSSSSSSSSSs",
      ".ssssssssssssss.",
      "..hhhhhkkkkkk...",
      "..hhihkkkkkkk...",
      "..hhhjkkkkkkkk..",
      "..ihhkkkkkkjk...",
      "...ihhkkkkkk....",
      ".....jjkkkj.....",
    ],
    eyes: [[8, 7], [11, 7]],
    eyeW: 1,
    eye: ["e", "w"],
    torso: [
      ".DuDDDd.",
      "nMMDDMMm",
      "nMMMDMMm",
      "nMMMMMMm",
      "nMMMMMmm",
      "ccbSSbbc",
      "SSSssSSs",
      ".ssssss.",
    ],
    arm: ["M", "m"],
    hand: ["k", "j"],
    leg: ["S", "s"],
    boot: ["b", "c"],
    behind: (p, x, y, wave, fly) => {
      // cola de caballo y mochila
      p.layer((l) => ribbon(l, x + 2, y - 5, 6, 3, wave, fly, "h", "i"));
      p.layer((l) => l.art([".bbb", "bbbb", "bSbc", "bbbc", "cccc"], x - 2, y + 1));
    },
  },
  astronaut: {
    name: "Astronauta",
    colors: { main: "#e4eaf8", secondary: "#ff8a30", detail: "#38c8f0" },
    extra: {},
    head: [
      ".....nnnnMM.....",
      "...nnnMMMMMMm...",
      "..nnMMMMMMMMMm..",
      "..nMMMooooooMMm.",
      ".nMMMouuDDDDoMm.",
      ".SSMoDuwDDDDDom.",
      ".SsMoDDDDDDDDom.",
      ".SsMoDDDDDDDDom.",
      "..MMoDDDDDDDdom.",
      "..mMModddddddMm.",
      "...mMMooooooMm..",
      "....mmMMMMMmm...",
    ],
    eyes: [[7, 6], [11, 6]],
    eyeW: 1,
    eye: ["e", "w"],
    torso: [
      ".tSSSSs.",
      "nnMMMMMm",
      "nMoooMMm",
      "nMoDtoMm",
      "nMoooMMm",
      "nMMMMMmm",
      "SSSSSSSs",
      ".mmmmmm.",
    ],
    arm: ["M", "m"],
    hand: ["S", "s"],
    leg: ["M", "m"],
    boot: ["S", "s"],
    behind: (p, x, y) => {
      p.layer((l) => l.art([".nMm", "nMMm", "nSSs", "nMMm", "nMMm", "nMMm", ".mm."], x - 3, y));
    },
  },
  ninja: {
    name: "Ninja",
    colors: { main: "#6a4fd8", secondary: "#342a6e", detail: "#ff3d70" },
    extra: { k: "#ffd0a6", j: "#e39a76" },
    head: [
      "......nnnM......",
      "....nnMMMMMm....",
      "...nMMMMMMMMm...",
      "..nMMMMMMMMMMm..",
      "..uDDDDDDDDDDD..",
      "..dDDDDDDDuwDd..",
      "..nMMMskkkkkkm..",
      "..nMMskkkkkkkk..",
      "..nMMMskkkkjkm..",
      "..mMMMMSSSSSSs..",
      "...mMMMMSSSSs...",
      ".....mmsssss....",
    ],
    eyes: [[8, 6], [11, 6]],
    eyeW: 1,
    eye: ["e", "w"],
    torso: [
      ".SSSSSs.",
      "nMMSMMMm",
      "nMMMSMMm",
      "nMMMMSMm",
      "uDDDDDDd",
      "dDDuDDdd",
      "nMMMMMMm",
      ".mmmmmm.",
    ],
    arm: ["M", "s"],
    hand: ["k", "j"],
    leg: ["M", "s"],
    boot: ["S", "s"],
    behind: (p, x, y, wave, fly) => {
      p.layer((l) => ribbon(l, x + 2, y - 5, 9, 2, wave + 2, fly, "d", "d"));
      p.layer((l) => ribbon(l, x + 2, y - 7, 8, 2, wave, fly, "D", "d"));
    },
  },
  fox: {
    name: "Zorro cibernético",
    colors: { main: "#f57a1f", secondary: "#fff0d8", detail: "#25e8d8" },
    extra: { g: "#a8b4d4", G: "#6a7598" },
    head: [
      "...n.......M....",
      "...nM.....MM....",
      "...nDM...MDm....",
      "...nDMM.MMDm....",
      "...nMMMMMMMm....",
      "..nMMMMMMMMMM...",
      "..nMMMMMMuDDDD..",
      "..nMMMMMMdDDwDM.",
      "..tSSMMMMMMMMMMe",
      "...tSSSSSSSSSSSe",
      "....tSSSSSSsss..",
      ".....sssss......",
    ],
    eyes: [[7, 6]],
    eyeW: 2,
    eye: ["e", "w"],
    torso: [
      "..tSSs..",
      "nMMtSSMm",
      "nMMtSSMm",
      "nMMMSsMm",
      "gGGDuGGg",
      "nMMMMMMm",
      "nMMMMMmm",
      ".mmmmmm.",
    ],
    arm: ["M", "m"],
    hand: ["g", "G"],
    leg: ["M", "m"],
    boot: ["g", "G"],
    behind: (p, x, y, wave, fly) => {
      // cola gorda con la punta clara
      const sway = [0, 1, 0, -1][wave];
      const up = fly > 3 ? 2 : 0;
      p.layer((l) => {
        l.line(x - 1, y + 5, x - 4, y + 3 + up, 3, "M");
        l.line(x - 4, y + 3 + up, x - 6, y - 1 + sway + up * 2, 4, "M");
        l.line(x - 3, y + 6, x - 5, y + 4 + up, 1, "m");
        l.rect(x - 6, y - 2 + sway + up * 2, 3, 3, "S");
        l.set(x - 5, y - 3 + sway + up * 2, "t");
      });
    },
  },
  knight: {
    name: "Caballero",
    colors: { main: "#aab6cc", secondary: "#3558c8", detail: "#ee3b46" },
    extra: { y: "#ffd447", Y: "#c98e1c" },
    head: [
      "....uuDDD.......",
      "...uDDDDDDd.....",
      "..DDd.nnMDd.....",
      "..Dd.nnMMMMm....",
      "....nnMMMMMMm...",
      "....nMMMMMMMMm..",
      "....nMyyyyyyyY..",
      "....nMooooooom..",
      "....nMooooooom..",
      "....nMMMMMmMmm..",
      "....mMMMMMmMm...",
      ".....mmmmmmm....",
    ],
    eyes: [[8, 7], [11, 7]],
    eyeW: 1,
    eye: ["y", "w"],
    torso: [
      "nnnMMMmm",
      "nMMyyMMm",
      "SSSyySSs",
      "tSyyyySs",
      "tSSyySSs",
      "YYYyyYYY",
      "nMSSSSMm",
      ".mssssm.",
    ],
    arm: ["M", "m"],
    hand: ["n", "m"],
    leg: ["M", "m"],
    boot: ["n", "m"],
    behind: (p, x, y, wave, fly) => {
      // capa
      p.layer((l) => {
        for (let j = 0; j < 10; j++) {
          const out = Math.round((j * (1 + fly)) / 5) + (j > 4 ? [0, 1, 0, -1][(wave + (j >> 2)) % 4] : 0);
          const top = y + j - (fly > 3 ? j >> 1 : 0);
          l.rect(x - 1 - out, top, 4 + out, 1, "S");
          l.set(x - 1 - out, top, "s");
          l.set(x - out + 1, top, j < 6 ? "t" : "s");
        }
      });
    },
  },
  alien: {
    name: "Alien",
    colors: { main: "#63d94e", secondary: "#4a3a9a", detail: "#ffc928" },
    extra: {},
    head: [
      ".uD..........uD.",
      ".DDm........mDD.",
      "....m.nnnM.m....",
      ".....nnMMMMm....",
      "...nnnMMMMMMMm..",
      "..nnMMMMMMMMMMm.",
      "..nMMMMMMMMMMMm.",
      "..nMMMMMMMMMMMm.",
      "..mMMMMMMMMMMMm.",
      "...mMMMMMMMMMm..",
      "....mmMMMmmMm...",
      "......mmMMm.....",
    ],
    eyes: [[6, 6], [11, 6]],
    eyeW: 3,
    eye: ["e", "w"],
    torso: [
      ".uDDDDd.",
      "tSSSSSSs",
      "tSSuDSSs",
      "tSSDdSSs",
      "tSSSSSSs",
      "DDDDDDDd",
      "tSSSSSss",
      ".ssssss.",
    ],
    arm: ["S", "s"],
    hand: ["M", "m"],
    leg: ["S", "s"],
    boot: ["D", "d"],
  },
};

const IDS = Object.keys(DEFS) as HeroId[];

export const defaultLook = (hero: HeroId): Look => ({ hero, ...DEFS[hero].colors });

export const HEROES: { id: HeroId; name: string }[] = IDS.map((id) => ({ id, name: DEFS[id].name }));

interface Pose {
  /** corrimiento de la cabeza y del torso (rebote e inclinación) */
  hx: number;
  hy: number;
  tx: number;
  ty: number;
  /** cadera */
  hip: number;
  /** [de adelante, de atrás] */
  legs: [Limb, Limb];
  arms: [Limb, Limb];
  eyes: Eyes;
  wave: number;
  /** cuánto vuelan capa, cola y pañuelo (0..4) */
  fly: number;
}

const STAND: Limb = [0, 3, 0, 7];
const REST: Limb = [0, 3, 1, 5];
const BASE: Pose = { hx: 0, hy: 0, tx: 0, ty: 0, hip: 22, legs: [[1, 3, 1, 7], [-1, 3, -2, 7]], arms: [REST, [0, 3, -1, 5]], eyes: "open", wave: 0, fly: 0 };

/* ciclos: la pierna de atrás va media vuelta corrida respecto de la de adelante */
const WALK_LEG: Limb[] = [[2, 3, 4, 7], STAND, [-1, 4, -4, 7], [3, 3, 1, 5]];
const WALK_ARM: Limb[] = [[-2, 3, -3, 5], REST, [2, 3, 4, 3], REST];
const RUN_LEG: Limb[] = [[3, 3, 5, 6], [1, 4, 0, 7], [-1, 3, -4, 6], [-2, 3, -6, 3], [1, 3, -2, 4], [4, 2, 4, 5]];
const RUN_ARM: Limb[] = [[-3, 1, -5, -1], [-2, 3, -3, 2], [0, 3, 2, 3], [3, 2, 5, -1], [2, 3, 4, 1], [0, 3, 0, 4]];
const FAR = (a: Limb): Limb => [a[0] - 1, a[1], a[2] - 1, a[3]];

function pose(frame: HeroFrame): Pose {
  const walk = ["walk1", "walk2", "walk3", "walk4"].indexOf(frame);
  if (walk >= 0) {
    const up = walk % 2 ? -1 : 0;
    return {
      ...BASE, hy: up, ty: up, hip: 22 + up, wave: walk, fly: 2,
      legs: [adjust(WALK_LEG[walk], up), adjust(FAR(WALK_LEG[(walk + 2) % 4]), up)],
      arms: [WALK_ARM[walk], WALK_ARM[(walk + 2) % 4]],
    };
  }
  const run = ["run1", "run2", "run3", "run4", "run5", "run6"].indexOf(frame);
  if (run >= 0) {
    const bob = [0, 1, -1][run % 3];
    return {
      ...BASE, hx: 3, tx: 1, hy: bob + 1, ty: bob, hip: 22 + Math.min(0, bob), wave: run % 4, fly: 4,
      legs: [adjust(RUN_LEG[run], Math.min(0, bob)), adjust(FAR(RUN_LEG[(run + 3) % 6]), Math.min(0, bob))],
      arms: [RUN_ARM[run], RUN_ARM[(run + 3) % 6]],
    };
  }
  switch (frame) {
    case "idle2":
      return { ...BASE, hy: 1, ty: 1, wave: 1, arms: [[0, 2, 1, 4], [0, 2, -1, 4]] };
    case "blink":
      return { ...BASE, eyes: "blink" };
    case "jump":
      return { ...BASE, hy: -2, ty: -2, hip: 20, wave: 1, fly: 1, legs: [[4, 1, 3, 5], [-1, 3, -4, 6]], arms: [[4, 0, 8, -4], [-3, 2, -6, 3]] };
    case "fall":
      return { ...BASE, hy: -1, ty: -1, hip: 21, wave: 2, fly: 4, legs: [[2, 3, 3, 7], [-2, 2, -4, 5]], arms: [[4, 0, 8, -2], [-4, 0, -7, -3]] };
    case "skid":
      return { ...BASE, hx: -2, tx: -1, hy: 1, ty: 1, hip: 23, wave: 3, fly: 3, legs: [[3, 2, 6, 6], [2, 3, 1, 6]], arms: [[3, 1, 6, 0], [2, 2, 4, 3]] };
    case "hurt":
      return { ...BASE, hx: -2, tx: -1, hip: 21, eyes: "hurt", wave: 3, fly: 2, legs: [[3, 2, 5, 5], [0, 3, -3, 6]], arms: [[4, -1, 7, -4], [-4, -1, -7, -3]] };
    case "win":
      return { ...BASE, eyes: "happy", wave: 1, legs: [[2, 3, 3, 7], [-2, 3, -3, 7]], arms: [[-4, 0, -7, -6], [4, 0, 7, -6]] };
    case "dash":
      // lanzado hacia adelante, con las piernas atrás
      return { ...BASE, hx: 4, tx: 2, hy: 2, ty: 1, hip: 21, wave: 2, fly: 4, legs: [[-3, 2, -7, 3], [-2, 3, -6, 5]], arms: [[-4, 1, -7, 1], [-3, 2, -6, 3]] };
    case "wall":
      // agarrado a la pared que tiene adelante
      return { ...BASE, hx: 1, tx: 1, hip: 21, wave: 2, fly: 1, legs: [[4, 1, 4, 5], [2, 3, 3, 7]], arms: [[4, -1, 6, -5], [3, 1, 5, 0]] };
    case "pound":
      // hecho un bollo cayendo de cola
      return { ...BASE, hy: 3, ty: 2, hip: 22, eyes: "hurt", wave: 3, fly: 0, legs: [[4, 0, 4, 4], [-4, 0, -4, 4]], arms: [[3, 2, 4, 5], [-3, 2, -4, 5]] };
    case "glide":
      // colgado del planeador
      return { ...BASE, hy: 1, hip: 21, wave: 1, fly: 3, legs: [[1, 3, -1, 7], [-2, 3, -4, 6]], arms: [[3, -3, 5, -8], [-3, -3, -5, -8]] };
    case "slide":
      // cabeza baja y piernas estiradas hacia adelante: no pasa de una celda de alto
      return { ...BASE, hx: -2, tx: -1, hy: 9, ty: 6, hip: 28, wave: 2, fly: 4, legs: [[4, 0, 8, 1], [3, -2, 6, 1]], arms: [[-2, 1, -4, 3], [-3, 0, -5, 2]] };
    default:
      return BASE;
  }
}

/** con la cadera más alta, los tobillos bajan lo mismo para seguir en el piso */
function adjust(l: Limb, up: number): Limb {
  return up && l[3] >= 7 ? [l[0], l[1], l[2], l[3] - up] : l;
}

function leg(p: Pen, h: Hero, l: Limb, x: number, y: number, far: number) {
  p.layer((q) => {
    const kx = x + l[0];
    const ky = y + l[1];
    const fx = x + l[2];
    const fy = Math.min(29, y + l[3]);
    q.line(x, y, kx, ky, 3, h.leg[far]);
    q.line(kx, ky, fx, fy - 1, 3, h.leg[far]);
    q.rect(fx, fy, 4, 2, h.boot[far]);
    q.set(fx + 3, fy, ".");
  });
}

function arm(p: Pen, h: Hero, a: Limb, x: number, y: number, far: number) {
  p.layer((q) => {
    q.line(x, y, x + a[0], y + a[1], 2, h.arm[far]);
    q.line(x + a[0], y + a[1], x + a[2], y + a[3], 2, h.arm[far]);
    q.rect(x + a[2], y + a[3], 2, 2, h.hand[far]);
  });
}

function eyes(p: Pen, h: Hero, kind: Eyes, x: number, y: number) {
  const [ink, shine] = h.eye;
  // sobre fondo oscuro (casco) el ojo cerrado se dibuja igual: es del color del ojo
  h.eyes.forEach(([ex, ey], i) => {
    const w = h.eyeW;
    const X = x + ex;
    const Y = y + ey;
    if (kind === "open") {
      p.rect(X, Y, w, w > 2 ? 3 : 2, ink);
      if (w > 1) p.set(X + w - 1, Y, shine);
    } else if (kind === "blink") p.rect(X, Y + 1, Math.max(2, w), 1, ink);
    else if (kind === "happy") {
      p.set(X - (w === 1 ? 1 : 0), Y + 1, ink);
      p.rect(X, Y, Math.max(1, w - 1), 1, ink);
      p.set(X + Math.max(1, w - 1), Y + 1, ink);
    } else {
      // > <
      const d = i === 0 ? 1 : -1;
      const bx = d > 0 ? X : X + 1;
      p.set(bx, Y - 0, ink);
      p.set(bx + d, Y + 1, ink);
      p.set(bx, Y + 2, ink);
    }
  });
}

export function heroGrid(id: HeroId, frame: HeroFrame): string[] {
  const h = DEFS[id];
  const q = pose(frame);
  const p = new Pen();
  const tx = 8 + q.tx;
  const ty = 15 + q.ty;
  const hx = 4 + q.hx;
  const hy = 4 + q.hy;
  const shoulder = ty + 2;
  h.behind?.(p, tx, ty, q.wave, q.fly);
  arm(p, h, q.arms[1], tx + 5, shoulder, 1);
  leg(p, h, q.legs[1], 10, q.hip, 1);
  const slide = frame === "slide";
  if (!slide) leg(p, h, q.legs[0], 11, q.hip, 0);
  p.layer((l) => l.art(h.torso, tx, ty));
  if (slide) leg(p, h, q.legs[0], 11, q.hip, 0);
  // los brazos levantados pasan por detrás de la cabeza para no taparle la cara
  const raised = q.arms[0][3] <= -2;
  if (raised) arm(p, h, q.arms[0], tx + 2, shoulder, 0);
  p.layer((l) => l.art(h.head, hx, hy));
  eyes(p, h, q.eyes, hx, hy);
  if (!raised) arm(p, h, q.arms[0], tx + 2, shoulder, 0);
  return p.g.map((r) => r.join(""));
}

/** factor > 1 aclara (hacia blanco), < 1 oscurece (con un toque azulado) */
function tone(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number, cool: number) => Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * (k + cool));
  return `rgb(${c(n >> 16, -0.03)},${c((n >> 8) & 255, 0)},${c(n & 255, 0.08)})`;
}

export function heroPalette(id: HeroId, colors: HeroColors = DEFS[id].colors): Record<string, string> {
  const { main, secondary, detail } = colors;
  return {
    ...FIXED, ...DEFS[id].extra,
    M: main, n: tone(main, 1.4), m: tone(main, 0.64),
    S: secondary, t: tone(secondary, 1.4), s: tone(secondary, 0.64),
    D: detail, u: tone(detail, 1.45), d: tone(detail, 0.64),
  };
}

const cache = new Map<string, HTMLCanvasElement>();

/** cuadro de 24x32 px: dibujarlo con imageSmoothingEnabled = false */
export function heroFrame(id: HeroId, frame: HeroFrame, colors: HeroColors = DEFS[id].colors): HTMLCanvasElement {
  const key = id + frame + colors.main + colors.secondary + colors.detail;
  let c = cache.get(key);
  if (c) return c;
  c = document.createElement("canvas");
  c.width = HERO_W;
  c.height = HERO_H;
  const g = c.getContext("2d")!;
  const pal = heroPalette(id, colors);
  heroGrid(id, frame).forEach((row, y) => {
    for (let x = 0; x < HERO_W; x++) {
      if (row[x] === ".") continue;
      g.fillStyle = pal[row[x]];
      g.fillRect(x, y, 1, 1);
    }
  });
  cache.set(key, c);
  return c;
}

export function drawHeroIcon(canvas: HTMLCanvasElement, id: HeroId, colors?: HeroColors): void {
  const k = 4;
  canvas.width = HERO_W * k;
  canvas.height = HERO_H * k;
  const g = canvas.getContext("2d")!;
  g.imageSmoothingEnabled = false;
  g.drawImage(heroFrame(id, "idle", colors), 0, 0, canvas.width, canvas.height);
}

/** silueta de un solo color, para las estelas */
export function heroGhost(id: HeroId, frame: HeroFrame, color: string): HTMLCanvasElement {
  const key = "ghost" + id + frame + color;
  let c = cache.get(key);
  if (c) return c;
  c = document.createElement("canvas");
  c.width = HERO_W;
  c.height = HERO_H;
  const g = c.getContext("2d")!;
  g.fillStyle = color;
  heroGrid(id, frame).forEach((row, y) => {
    for (let x = 0; x < HERO_W; x++) if (row[x] !== ".") g.fillRect(x, y, 1, 1);
  });
  cache.set(key, c);
  return c;
}

const gliders = new Map<HeroId, HTMLCanvasElement>();

/** planeador de 32x14 con los colores de fábrica del personaje */
export function heroGlider(id: HeroId): HTMLCanvasElement {
  let c = gliders.get(id);
  if (c) return c;
  c = document.createElement("canvas");
  c.width = 32;
  c.height = 14;
  const g = c.getContext("2d")!;
  const pal = heroPalette(id);
  const px = (color: string, x: number, y: number, w: number, h: number) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  for (let x = 0; x < 32; x++) {
    const top = Math.round(((x - 15.5) / 15.5) ** 2 * 6);
    const panel = Math.floor(x / 5.4) % 2;
    px(pal.o, x, top, 1, 6);
    px(panel ? pal.D : pal.S, x, top + 1, 1, 4);
    px(panel ? pal.u : pal.t, x, top + 1, 1, 1);
  }
  // tiradores hacia las manos
  for (let i = 0; i < 6; i++) {
    px(pal.o, 4 + Math.round(i * 1.2), 8 + i, 1, 1);
    px(pal.o, 27 - Math.round(i * 1.2), 8 + i, 1, 1);
  }
  gliders.set(id, c);
  return c;
}
