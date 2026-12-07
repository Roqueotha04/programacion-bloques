/* "Pista de pruebas": fija, no se edita ni se guarda. Se juega con vidas infinitas y todos los poderes.
   Seis distritos armados con tramos (cada tramo es una función); todo es determinista.

   Reglas para tocarla:
   - Se llega a cada distrito por la "cubierta de llegada" (arriba a la izquierda). Su bandera tiene que ser
     la más alta de la zona: `warp` (el selector de distritos) va a la primera bandera de arriba abajo.
   - Todo sótano tiene ventilador para salir; los pozos sin fondo devuelven a la bandera.
   - Portales: llevan a la primera celda de ese color (zona, fila, columna); desde la primera, a la segunda.
     Celeste: gimnasio <-> ciudad, y las demás celestes vuelven al gimnasio. Naranja: ciudad <-> núcleo.
     Violeta: cueva <-> glaciar, y la del núcleo lleva a la cueva. Verde: estación <-> núcleo. */
import { setCell } from "./level";
import { EMPTY, PIECES } from "./pieces";
import type { Env, Level, PieceId, Zone } from "./types";

const H = 48;
/** primera fila del suelo */
const G = 40;
/** fila donde se está parado */
const Y = G - 1;

type Rnd = (n: number) => number;
/** un tramo dibuja desde la columna x; sky = deja el cielo libre para las rutas de arriba */
type Chunk = { w: number; sky?: boolean; draw: (d: Draw, x: number) => void };

interface Draw {
  put(id: PieceId, x: number, y: number): void;
  box(id: PieceId, x: number, y: number, w?: number, h?: number): void;
  clear(x: number, y: number, w: number, h: number): void;
  coins(x: number, y: number, n: number, gap?: number): void;
  rnd: Rnd;
}

function painter(z: Zone, rnd: Rnd): Draw {
  const fill = (ch: string, x: number, y: number, w: number, h: number) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) setCell(z, i, j, ch);
  };
  const d: Draw = {
    put: (id, x, y) => setCell(z, x, y, PIECES[id].ch),
    box: (id, x, y, w = 1, h = 1) => fill(PIECES[id].ch, x, y, w, h),
    clear: (x, y, w, h) => fill(EMPTY, x, y, w, h),
    coins(x, y, n, gap = 1) {
      for (let i = 0; i < n; i++) d.put("coin", x + i * gap, y);
    },
    rnd,
  };
  return d;
}

/** números repetibles (mulberry32) */
function random(seed: number): Rnd {
  let a = seed;
  return (n) => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n);
  };
}

/* ── tramos ── */

/** llano con adornos y monedas */
const plaza = (w: number, decor: PieceId, flag = false): Chunk => ({
  w,
  sky: true,
  draw(d, x) {
    for (let i = 2; i < w - 2; i += 5 + d.rnd(4)) d.put(decor, x + i, Y);
    d.coins(x + 4, Y - 2, Math.min(6, w - 8), 2);
    if (flag) d.put("checkpoint", x + (w >> 1), Y);
  },
});

/** torre para trepar: balcones alternados, ascensor al pie y premio arriba */
const tower = (top: number, prize: PieceId): Chunk => ({
  w: 22,
  draw(d, x) {
    d.box("rock", x + 9, top, 4, G - top - 3); // abajo se pasa caminando
    for (let y = Y - 4, i = 0; y > top; y -= 4, i++) {
      const left = i % 2 === 0;
      d.box("platform", left ? x + 4 : x + 13, y, 5);
      d.coins(left ? x + 5 : x + 14, y - 1, 3);
    }
    d.put("movingV", x + 1, Y);
    d.put("movingV", x + 19, Y - 8);
    d.put(prize, x + 11, top - 1);
    d.put("lamp", x + 9, top - 1);
    d.put("spring", x + 18, Y);
  },
});

/** pozo vertical para el salto de pared, con ventilador para el que prefiera subir sin trepar */
const shaft = (top: number, prize: PieceId): Chunk => ({
  w: 18,
  draw(d, x) {
    d.box("rock", x + 4, top, 2, Y - 2 - top);
    d.box("rock", x + 11, top + 4, 2, G - top - 7);
    d.box("platform", x + 6, top, 5);
    for (let y = Y - 4, i = 0; y > top + 2; y -= 5, i++) {
      d.put("coin", x + 8, y);
      d.box("platform", i % 2 ? x + 6 : x + 9, y - 2, 2);
    }
    d.put(prize, x + 8, top - 1);
    d.box("fan", x + 7, G, 3);
    d.box("platform", x + 13, top + 8, 4);
    d.put("coin", x + 15, top + 7);
  },
});

/** sótano secreto: se baja por un hueco y se sale con el ventilador */
const cellar = (w: number, prize: PieceId, guard?: PieceId, extra?: PieceId): Chunk => ({
  w,
  sky: true,
  draw(d, x) {
    d.clear(x + 3, G, 3, 2);
    d.clear(x + 2, G + 2, w - 4, 5);
    d.box("fan", x + 3, H - 2, 3); // un escalón arriba del piso: la columna asoma por el hueco
    d.coins(x + 7, G + 5, w - 12);
    d.put(prize, x + w - 4, H - 2);
    if (guard) d.put(guard, x + (w >> 1) + 1, H - 2);
    if (extra) d.put(extra, x + w - 6, H - 2);
    d.put("crystal", x + 2, H - 2);
    d.box("platform", x + 3, G, 3); // tapa: se baja con abajo + salto
  },
});

/** pozos sin fondo, cada vez más largos, con plataformas que van y vienen en los grandes */
const chasms = (gaps: number[]): Chunk => ({
  w: gaps.reduce((a, g) => a + g + 7, 6),
  sky: true,
  draw(d, x) {
    let at = x + 6;
    for (const g of gaps) {
      d.clear(at, G, g, H - G);
      if (g > 7) d.put("movingH", at + 1, G - 1);
      d.coins(at + 1, Y - 3 - (g > 5 ? 1 : 0), g - 1, 2);
      at += g + 7;
    }
  },
});

/** lago con islas fijas, un ascensor y adornos de peligro */
const lake = (w: number, liquid: "lava" | "spikes"): Chunk => ({
  w,
  sky: true,
  draw(d, x) {
    d.clear(x + 3, G, w - 6, 2);
    d.box(liquid, x + 3, liquid === "lava" ? G : G + 1, w - 6, liquid === "lava" ? 2 : 1);
    for (let i = 7, k = 0; i < w - 7; i += 7, k++) {
      d.box("rock", x + i, G - (k % 3), 3, 2 + (k % 3));
      d.put("coin", x + i + 1, G - 2 - (k % 3));
    }
    d.box("platform", x + 3, G - 6, 3);
    d.box("platform", x + w - 6, G - 6, 3);
    d.box("platform", x + 8, G - 9, w - 16);
    d.coins(x + 10, G - 10, (w - 20) >> 1, 2);
  },
});

/** pistas de superficies */
const runway = (parts: [PieceId, number][]): Chunk => ({
  w: parts.reduce((a, p) => a + p[1] + 3, 3),
  sky: true,
  draw(d, x) {
    let at = x + 3;
    for (const [id, n] of parts) {
      d.box(id, at, G, n);
      d.coins(at + 1, Y - 1, n >> 2, 3);
      at += n + 3;
    }
  },
});

/** túneles de una celda: solo deslizándose */
const tunnels = (n: number): Chunk => ({
  w: 6 + n * 12,
  sky: true,
  draw(d, x) {
    for (let i = 0; i < n; i++) {
      const at = x + 6 + i * 12;
      d.box("rock", at, G - 6 - i * 2, 4, 5 + i * 2);
      d.coins(at, Y, 4);
      d.put("coin", at + 1, G - 7 - i * 2);
    }
  },
});

/** escalera de muros para comparar alturas de salto */
const steps = (heights: number[]): Chunk => ({
  w: 5 + heights.length * 8,
  sky: true,
  draw(d, x) {
    heights.forEach((h, i) => {
      const at = x + 5 + i * 8;
      d.box("rock", at, G - h, 3, h);
      d.put(i === heights.length - 1 ? "gem" : "coin", at + 1, G - h - 1);
    });
  },
});

/** caída larga: meseta alta a la que se sube con resorte y balcones, para planear hasta lejos */
const mesa = (top: number): Chunk => ({
  w: 44,
  draw(d, x) {
    d.put("spring", x + 3, Y);
    for (let y = Y - 5, i = 0; y > top; y -= 5, i++) d.box("platform", x + (i % 2 ? 2 : 6), y, 4);
    d.box("rock", x + 10, top, 5, 2);
    d.put("life", x + 12, top - 1);
    d.coins(x + 17, top + 2, 8, 3);
    for (let i = 0; i < 6; i++) d.put("coin", x + 19 + i * 4, top + 6 + i * 4);
    d.box("platform", x + 28, top + 10, 4);
    d.box("platform", x + 36, top + 18, 4);
  },
});

/** llave en un balcón y, más adelante, la bóveda con su puerta */
const vault = (key: "keyRed" | "keyBlue" | "keyYellow", door: "doorRed" | "doorBlue" | "doorYellow", prize: PieceId): Chunk => ({
  w: 28,
  draw(d, x) {
    d.box("platform", x + 3, Y - 4, 4);
    d.box("platform", x + 8, Y - 8, 4);
    d.box("platform", x + 2, Y - 12, 4);
    d.put(key, x + 3, Y - 13);
    d.box("rock", x + 15, G - 9, 11, 2);
    d.box("rock", x + 24, G - 7, 2, 7);
    d.box(door, x + 16, G - 7, 1, 7);
    d.put(prize, x + 21, Y);
    d.coins(x + 18, Y - 2, 5);
    d.put("life", x + 20, G - 10);
  },
});

/** botón que alterna bloques: abre una cámara y tiende un puente */
const switches = (): Chunk => ({
  w: 34,
  draw(d, x) {
    d.put("button", x + 3, Y);
    d.box("blockOn", x + 9, G - 6, 1, 6);
    d.box("rock", x + 9, G - 8, 9, 2);
    d.box("blockOn", x + 17, G - 6, 1, 6);
    d.put("gem", x + 13, Y);
    d.coins(x + 11, Y - 2, 5);
    d.clear(x + 21, G, 9, H - G);
    d.box("blockOff", x + 21, G, 9);
    d.coins(x + 22, Y - 2, 4, 2);
    d.put("button", x + 31, Y);
    d.box("blockOff", x + 12, G - 13, 6);
    d.box("blockOn", x + 20, G - 17, 6);
    d.box("platform", x + 5, G - 12, 4);
    d.coins(x + 21, G - 18, 4);
  },
});

/** galería de peligros: sierras, láseres y cañones, con un camino alto para esquivarlos */
const gauntlet = (lasers: number, saws: number): Chunk => ({
  w: 16 + lasers * 6 + saws * 9,
  draw(d, x) {
    let at = x + 6;
    d.box("rock", at - 1, G - 8, lasers * 6, 1);
    for (let i = 0; i < lasers; i++, at += 6) {
      d.put("laser", at + 1, G - 7);
      d.put("coin", at + 4, Y);
    }
    for (let i = 0; i < saws; i++, at += 9) {
      if (i % 2) d.put("sawV", at + 3, Y);
      else d.put("sawH", at, Y);
      d.box("platform", at + 1, G - 5, 4);
      d.put("coin", at + 3, G - 6);
    }
    d.box("rock", at + 3, G - 2, 1, 2);
    d.put("cannonL", at + 3, G - 3);
    d.put("cannonR", x + 8, G - 13);
    d.box("platform", x + 2, G - 4, 3);
    d.box("platform", x + 8, G - 12, lasers * 6 + saws * 9 - 4);
    d.coins(x + 12, G - 13, 6, 3);
  },
});

/** patio cerrado por dos muretes con enemigos para pisar, deslizar y golpear */
const yard = (foes: PieceId[]): Chunk => ({
  w: 10 + foes.length * 5,
  sky: true,
  draw(d, x) {
    const w = 10 + foes.length * 5;
    d.box("rock", x + 2, G - 2, 1, 2);
    d.box("rock", x + w - 3, G - 2, 1, 2);
    foes.forEach((foe, i) => d.put(foe, x + 6 + i * 5, foe === "flyer" ? Y - 3 : Y));
    d.box("platform", x + 5, G - 5, 4);
    d.box("platform", x + w - 10, G - 6, 4);
    d.put("coin", x + 6, G - 6);
    d.put("coin", x + w - 9, G - 7);
  },
});

/** arena de jefe: plana, sin nada hasta 9 celdas de alto; tribunas arriba */
const arena = (boss: PieceId, decor: PieceId): Chunk => ({
  w: 32,
  draw(d, x) {
    d.put("checkpoint", x + 2, Y);
    d.put(boss, x + 17, Y);
    d.put(decor, x + 1, Y);
    d.put(decor, x + 30, Y);
    d.box("platform", x + 3, G - 13, 7);
    d.box("platform", x + 22, G - 13, 7);
    d.box("platform", x + 12, G - 18, 8);
    d.coins(x + 13, G - 19, 6);
    d.put("life", x + 6, G - 14);
    d.put("spring", x + 30, Y - 0);
  },
});

/** rutas de arriba sobre un tramo libre: se sube por escalones y cada barrio las combina distinto */
function skyway(d: Draw, x: number, w: number, style: number): void {
  if (w < 20) return;
  const low = G - 11;
  d.box("platform", x + 1, G - 5, 3);
  d.box("platform", x + 5, low, 4);
  for (let i = 12, k = 0; i + 6 < w; i += 9 + d.rnd(3), k++) {
    const y = low - d.rnd(4);
    const len = 3 + d.rnd(3);
    if (style === 1 && k % 2) d.put("movingH", x + i, y);
    else d.box(style === 2 ? "rock" : "platform", x + i, y, len);
    d.coins(x + i, y - 2, len - 1);
    // segundo piso
    const high = G - 21 - d.rnd(6);
    if (k % 2 === 0) {
      d.box("platform", x + i + 2, high, 5);
      d.coins(x + i + 3, high - 1, 3);
      d.put("movingV", x + i, y - 3);
      if (style === 0) d.put("flyer", x + i + 4, high - 4);
      else if (style === 3) d.put("sawH", x + i, high - 3);
      else d.put(k % 4 ? "antenna" : "lamp", x + i + 5, high - 1);
    } else d.box("platform", x + i, G - 17, 3);
  }
}

/** adornos del cielo alto: islas escondidas y estalactitas */
function summit(d: Draw, w: number, decor: PieceId): void {
  for (let x = 30 + d.rnd(10), k = 0; x < w - 12; x += 31 + d.rnd(17), k++) {
    const y = 4 + d.rnd(5) + 4;
    d.box(k % 3 ? "platform" : "rock", x, y, 4 + d.rnd(4));
    d.put(decor, x, y - 1);
    d.coins(x + 1, y - 1, 3);
  }
}

interface District {
  env: Env;
  name: string;
  seed: number;
  decor: PieceId;
  lowGravity?: boolean;
  chunks: Chunk[];
  /** portal celeste del gimnasio u otro, junto a la llegada */
  gate: PieceId;
  /** portales al final del barrio */
  exits: PieceId[];
}

function district({ env, name, seed, decor, lowGravity, chunks, gate, exits }: District): Zone {
  const intro = 22;
  const outro = 8 + exits.length * 6;
  const w = chunks.reduce((a, c) => a + c.w, intro + outro);
  const z: Zone = { env, name, w, h: H, rows: Array<string>(H).fill(EMPTY.repeat(w)), ...(lowGravity && { lowGravity }) };
  const d = painter(z, random(seed));
  d.box("ground", 0, G, w, H - G);
  // cubierta de llegada
  d.box("platform", 2, 7, 10);
  d.put("checkpoint", 4, 6);
  d.put(decor, 10, 6);
  d.box("platform", 14, 15, 5);
  d.box("platform", 6, 23, 5);
  d.box("platform", 14, 31, 5);
  d.box("platform", 6, 35, 4);
  d.coins(15, 14, 3);
  d.coins(7, 22, 3);
  d.coins(15, 30, 3);
  d.put(gate, 12, Y);
  d.put(decor, 18, Y);

  let x = intro;
  let style = seed % 4;
  for (const c of chunks) {
    c.draw(d, x);
    if (c.sky) skyway(d, x, c.w, style++ % 4);
    x += c.w;
  }
  exits.forEach((id, i) => {
    d.put(id, x + 5 + i * 6, Y);
    d.put("lamp", x + 7 + i * 6, Y);
  });
  summit(d, w, decor);
  return z;
}

export function pistaLevel(): Level {
  const gym = district({
    env: "city", name: "Gimnasio", seed: 11, decor: "plant", gate: "plant", exits: ["portalCyan"],
    chunks: [
      plaza(24, "lamp", true),
      steps([2, 3, 4, 5, 7, 9]),
      tunnels(3),
      chasms([3, 5, 8, 11]),
      shaft(10, "gem"),
      mesa(9),
      runway([["ice", 12], ["mud", 8], ["conveyorR", 10], ["conveyorL", 10]]),
      yard(["walker", "walker", "jumper", "flyer"]),
      cellar(26, "life", "walker"),
      switches(),
      gauntlet(2, 2),
      vault("keyRed", "doorRed", "gem"),
    ],
  });
  const city = district({
    env: "city", name: "Ciudad de neón", seed: 23, decor: "lamp", gate: "portalCyan", exits: ["portalOrange"],
    chunks: [
      plaza(20, "antenna", true),
      tower(9, "gem"),
      yard(["walker", "jumper", "walker"]),
      cellar(30, "gem", "jumper", "life"),
      vault("keyBlue", "doorBlue", "gem"),
      chasms([4, 9, 6]),
      shaft(13, "coin"),
      gauntlet(4, 1),
      runway([["conveyorR", 18], ["conveyorL", 14]]),
      tower(15, "life"),
      switches(),
      mesa(12),
      arena("bossDrone", "antenna"),
      lake(34, "spikes"),
    ],
  });
  const cave = district({
    env: "cave", name: "Cueva de cristal", seed: 37, decor: "crystal", gate: "portalCyan", exits: ["portalViolet", "portalCyan"],
    chunks: [
      plaza(18, "crystal", true),
      cellar(40, "gem", "walker", "coin"),
      lake(42, "lava"),
      shaft(9, "gem"),
      tunnels(4),
      vault("keyYellow", "doorYellow", "gem"),
      runway([["mud", 14], ["mud", 6], ["conveyorL", 9]]),
      yard(["jumper", "flyer", "jumper", "walker", "flyer"]),
      arena("bossGolem", "crystal"),
      gauntlet(3, 3),
      lake(30, "spikes"),
      tower(11, "coin"),
      cellar(34, "gem", "flyer"),
    ],
  });
  const ice = district({
    env: "ice", name: "Glaciar", seed: 41, decor: "crystal", gate: "portalCyan", exits: ["portalViolet", "portalCyan"],
    chunks: [
      plaza(20, "plant", true),
      runway([["ice", 22], ["ice", 12]]),
      mesa(8),
      chasms([7, 10, 5, 12]),
      yard(["walker", "walker", "flyer"]),
      cellar(28, "gem", "walker", "life"),
      tower(10, "gem"),
      switches(),
      arena("bossYeti", "plant"),
      shaft(11, "gem"),
      gauntlet(1, 4),
      runway([["ice", 20], ["conveyorR", 12], ["ice", 14]]),
    ],
  });
  const space = district({
    env: "space", name: "Estación espacial", seed: 53, decor: "antenna", lowGravity: true, gate: "portalCyan", exits: ["portalGreen", "portalCyan"],
    chunks: [
      plaza(22, "antenna", true),
      chasms([9, 13, 7]),
      mesa(10),
      gauntlet(5, 2),
      steps([5, 8, 11, 13]),
      tower(9, "life"),
      vault("keyRed", "doorRed", "gem"),
      arena("bossOctopus", "antenna"),
      shaft(9, "gem"),
      chasms([11, 6, 14]),
      yard(["flyer", "flyer", "jumper", "flyer"]),
      cellar(32, "gem", "jumper"),
    ],
  });
  const core = district({
    env: "ultra", name: "Núcleo futurista", seed: 67, decor: "lamp", gate: "portalGreen", exits: ["portalViolet", "portalCyan"],
    chunks: [
      // portal a la ciudad, junto a la llegada
      {
        w: 18,
        sky: true,
        draw(d, x) {
          d.put("checkpoint", x + 4, Y);
          d.put("portalOrange", x + 12, Y);
        },
      },
      gauntlet(4, 3),
      switches(),
      lake(36, "lava"),
      tower(8, "gem"),
      runway([["conveyorL", 16], ["ice", 12], ["conveyorR", 16]]),
      yard(["jumper", "walker", "flyer", "jumper", "walker"]),
      cellar(36, "life", "flyer", "gem"),
      chasms([8, 12, 10]),
      vault("keyYellow", "doorYellow", "gem"),
      arena("bossCore", "lamp"),
      // la meta: se abre al vencer a los cinco jefes
      {
        w: 24,
        draw(d, x) {
          for (let i = 0; i < 4; i++) d.box("rock", x + 4 + i * 3, G - 1 - i, 3, 1 + i);
          d.box("rock", x + 16, G - 4, 6, 4);
          d.put("goal", x + 19, G - 5);
          d.put("crystal", x + 16, G - 5);
          d.put("crystal", x + 21, G - 5);
        },
      },
    ],
  });
  // el inicio va en la llegada del gimnasio, abajo
  painter(gym, random(1)).put("start", 3, Y);

  return { v: 3, name: "Pista de pruebas", opts: { hearts: 3 }, zones: [gym, city, cave, ice, space, core] };
}
