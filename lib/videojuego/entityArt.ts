/* Dibujo de lo que se mueve: enemigos, plataformas, sierras, láser, cañones, proyectiles y jefes.
   Los cuadros se arman la primera vez que se usan (nada de DOM al importar) y después solo se copian. */
import { ENTITY } from "./config";
import { laserOn } from "./entities";
import type { BossKind, Entity, EntityKind } from "./types";

const O = "#12142b";
/** borde claro por fuera del contorno: los enemigos se leen sobre fondos oscuros */
const HALO = "rgba(255,255,255,.5)";

/** lienzo de píxeles: se pinta con figuras, se le agrega contorno y se pasa a canvas */
export class Pix {
  d: string[];
  constructor(public w: number, public h: number) {
    this.d = Array<string>(w * h).fill("");
  }
  set(x: number, y: number, c: string) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
  }
  get(x: number, y: number): string {
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : "";
  }
  rect(x: number, y: number, w: number, h: number, c: string) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  }
  /** elipse llena; cx, cy pueden caer entre píxeles */
  ell(cx: number, cy: number, rx: number, ry: number, c: string) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.set(x, y, c);
  }
  line(x0: number, y0: number, x1: number, y1: number, c: string, t = 1) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) this.rect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), t, t, c);
  }
  /** polígono lleno, puntos [x0,y0,x1,y1,...] */
  poly(p: number[], c: string) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
          if (p[i + 1] > y !== p[j + 1] > y && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
        if (inside) this.set(x, y, c);
      }
  }
  /** pinta de color todo lo vacío que toca algo pintado */
  edge(c: string) {
    const add: number[] = [];
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++)
        if (!this.get(x, y) && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))) add.push(y * this.w + x);
    for (const i of add) this.d[i] = c;
    return this;
  }
  /** contorno oscuro + borde claro */
  outline() {
    return this.edge(O).edge(HALO);
  }
  canvas(flip = false, solid = ""): HTMLCanvasElement {
    const c = document.createElement("canvas");
    c.width = this.w;
    c.height = this.h;
    const g = c.getContext("2d")!;
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const v = this.d[y * this.w + x];
        if (!v) continue;
        g.fillStyle = solid || v;
        g.fillRect(flip ? this.w - 1 - x : x, y, 1, 1);
      }
    return c;
  }
}

/* ---------- enemigos (miran a la derecha) ---------- */

/** ojo blanco con pupila mirando adelante */
function eye(p: Pix, x: number, y: number, w = 3, h = 4) {
  p.rect(x, y, w, h, "#ffffff");
  p.rect(x + w - 2, y + 1, 2, h - 2, O);
}

/** escarabajo robot naranja; f = 0..3 (patas) */
export function walkerPix(f: number): Pix {
  const p = new Pix(20, 18);
  const bob = f % 2;
  // patas
  const a = [0, 1, 0, -1][f];
  for (const [x, k] of [[5, 1], [12, -1]]) {
    p.rect(x + a * k, 13, 2, 2, "#8a2c20");
    p.rect(x - 1 + a * k, 15, 4, 1 + (a * k > 0 ? 0 : 1), "#c8442a");
  }
  p.ell(9.5, 9 + bob, 7, 5.6, "#ff7a45");
  p.rect(4, 12 + bob, 12, 2, "#c8442a");
  p.ell(8, 6.5 + bob, 4, 2, "#ffb27a");
  p.rect(6, 5 + bob, 3, 1, "#ffe0c0");
  // antena
  p.line(7, 3 + bob, 5, 1 + bob, "#c8442a");
  p.rect(4, 1 + bob, 2, 2, "#ffe04d");
  eye(p, 10, 7 + bob);
  eye(p, 14, 7 + bob);
  // cejas enojadas y dientes
  p.line(9, 5 + bob, 12, 6 + bob, O);
  p.line(14, 6 + bob, 17, 5 + bob, O);
  p.rect(11, 12 + bob, 5, 1, O);
  p.set(12, 12 + bob, "#ffffff");
  p.set(14, 12 + bob, "#ffffff");
  return p.outline();
}

/** murciélago dron violeta; f = 0..3 (alas) */
export function flyerPix(f: number): Pix {
  const p = new Pix(26, 18);
  const tip = [3, 6, 11, 6][f];
  for (const s of [-1, 1]) {
    const x = (v: number) => 12.5 + s * v;
    p.poly([x(3), 7, x(11.5), tip, x(10), tip + 4, x(8), tip + 2.5, x(6), 12, x(3), 12], "#7a3ccc");
    p.line(x(3), 7, x(11), tip, "#d0a0ff");
  }
  // orejas
  p.poly([8, 6, 8, 1, 12, 5], "#b06bff");
  p.poly([17, 6, 18, 1, 14, 5], "#b06bff");
  p.ell(12.8, 9.5, 5.2, 5, "#b06bff");
  p.ell(11.5, 7, 2.5, 1.5, "#dcb8ff");
  eye(p, 11, 8, 3, 3);
  eye(p, 15, 8, 3, 3);
  p.line(11, 6, 13, 7, O);
  p.line(15, 7, 17, 6, O);
  p.set(12, 13, "#ffffff");
  p.set(15, 13, "#ffffff");
  return p.outline();
}

/** rana saltarina; pose 0 quieta, 1 agachada, 2 en el aire */
export function jumperPix(pose: number): Pix {
  const p = new Pix(20, 22);
  // los pies quedan en la fila 19
  const [rx, ry] = pose === 1 ? [8, 4.5] : pose === 2 ? [5.8, 7] : [7, 5.6];
  const cy = pose === 2 ? 10 : 18 - ry;
  if (pose === 2) {
    for (const x of [5, 13]) {
      p.line(x, 15, x - (x < 9 ? 2 : -2), 18, "#2c8a50", 2);
      p.rect(x - (x < 9 ? 3 : -2), 19, 3, 1, "#2c8a50");
    }
  } else for (const x of [2, 13]) p.rect(x, 17, 5, 3, "#2c8a50");
  p.ell(9.5, cy, rx, ry, "#5be07a");
  p.ell(9.5, cy + ry * 0.45, rx * 0.65, ry * 0.4, "#d4ffb8");
  p.ell(7, cy - ry * 0.55, 2.2, 1.1, "#c0ffcc");
  // ojos saltones
  const ey = Math.round(cy - ry) - 1;
  for (const x of [7, 13]) {
    p.ell(x + 0.5, ey + 1.5, 2.4, 2.4, "#5be07a");
    eye(p, x, ey, 3, pose === 1 ? 2 : 3);
  }
  const m = Math.round(cy + 1);
  p.rect(8, m, 7, 1, O);
  if (pose === 2) p.rect(10, m + 1, 3, 1, "#c8304a");
  return p.outline();
}

/* ---------- peligros y plataformas ---------- */

/** sierra de 18x18; f = 0..3 gira un cuarto de diente */
export function sawPix(f: number): Pix {
  const p = new Pix(18, 18);
  const c = 8.5;
  for (let y = 0; y < 18; y++)
    for (let x = 0; x < 18; x++) {
      const r = Math.hypot(x - c, y - c);
      let a = (Math.atan2(y - c, x - c) / (Math.PI * 2)) * 8 - f / 4;
      a -= Math.floor(a);
      if (r < 5.6 + a * 2.8) p.set(x, y, r > 5.6 ? "#eef2ff" : r > 4.6 ? "#8491c0" : "#c9d2ee");
    }
  p.ell(c, c, 2.6, 2.6, "#ff4d6d");
  p.rect(8, 8, 2, 2, "#ffd0d8");
  // brillos que giran con el disco
  const t = (f / 4) * (Math.PI / 4);
  for (const k of [0, Math.PI]) p.rect(Math.round(c + Math.cos(t + k) * 3.6), Math.round(c + Math.sin(t + k) * 3.6), 1, 1, "#ffffff");
  return p.edge(O);
}

/** plataforma móvil de 32x9; la parte de arriba (fila 1) es la que se pisa */
export function platformPix(up: boolean, f: number): Pix {
  const p = new Pix(32, 10);
  const [c, light, dark] = up ? ["#e8a838", "#fff0b0", "#9c6418"] : ["#ff8a38", "#ffd8a0", "#a84a18"];
  p.rect(0, 0, 32, 7, O);
  p.rect(1, 1, 30, 5, c);
  p.rect(1, 1, 30, 1, light);
  p.rect(1, 5, 30, 1, dark);
  for (let x = 6; x < 26; x += 5) p.line(x, 4, x + 2, 2, dark, 2);
  for (const x of [2, 28]) p.rect(x, 2, 2, 2, f ? "#ffffff" : "#8ff6ff");
  // propulsores
  for (const x of [5, 23]) {
    p.rect(x, 6, 4, 2, "#57679f");
    p.rect(x + 1, 8, 2, f ? 2 : 1, "#8ff6ff");
  }
  return p;
}

export function shotPix(f: number): Pix {
  const p = new Pix(16, 12);
  // estela hacia atrás (va hacia la derecha)
  p.rect(f, 4, 6, 1, "#ff7a2e");
  p.rect(2 - f, 7, 5, 1, "#ff7a2e");
  p.rect(1 + f, 5, 6, 2, "#ffd23f");
  p.ell(10, 5.5, 3.6, 3.6, "#ff3d4e");
  p.ell(10.5, 5.5, 2.2, 2.2, "#ffb02e");
  p.rect(10 + f, 4, 2, 2, "#ffffff");
  return p.outline();
}

/** pieza del cañón: 16x16, apunta a la derecha (se espeja) */
export function cannonPix(): Pix {
  const p = new Pix(16, 16);
  p.rect(0, 0, 16, 16, O);
  p.rect(1, 1, 14, 14, "#4a5272");
  p.rect(1, 1, 14, 1, "#8b95bc");
  p.rect(1, 13, 14, 2, "#2c3252");
  // caño
  p.rect(5, 4, 11, 9, O);
  p.rect(5, 5, 10, 7, "#8b95bc");
  p.rect(5, 5, 10, 2, "#c9d2ee");
  p.rect(5, 10, 10, 2, "#59607a");
  p.rect(12, 4, 4, 9, O);
  p.rect(13, 5, 2, 7, "#ff9a2e");
  p.ell(4, 8, 3, 3, "#c9d2ee");
  p.rect(3, 7, 2, 2, "#ff4d4d");
  for (const y of [2, 13]) p.set(2, y, "#e4e9ff");
  return p;
}

/** emisor del láser: 16x16, la boca mira hacia abajo */
export function emitterPix(): Pix {
  const p = new Pix(16, 16);
  p.rect(0, 0, 16, 12, O);
  p.rect(1, 1, 14, 10, "#4a5272");
  p.rect(1, 1, 14, 1, "#8b95bc");
  for (let x = 1; x < 15; x += 4) p.line(x, 4, x + 2, 2, "#ffd23f");
  p.rect(2, 6, 12, 3, "#2c3252");
  p.rect(3, 7, 10, 1, "#ff2e6a");
  p.rect(3, 11, 10, 4, O);
  p.rect(4, 11, 8, 3, "#8b95bc");
  p.rect(5, 13, 6, 3, O);
  p.rect(6, 13, 4, 2, "#ff2e6a");
  p.rect(7, 13, 2, 1, "#ffd0dc");
  return p;
}

/* ---------- jefes ---------- */

/** dron de la ciudad: 40x28; f = 0..3 (rotores y sirena) */
function dronePix(f: number): Pix {
  const p = new Pix(40, 28);
  // rotores
  for (const x of [6, 33]) {
    p.rect(x - 1, 5, 3, 7, "#8b95bc");
    const w = [6, 3, 1, 3][(f + (x > 20 ? 2 : 0)) % 4];
    p.rect(x - w, 3, w * 2 + 1, 1, "#e4e9ff");
    p.rect(x - 1, 3, 3, 2, "#59607a");
  }
  p.rect(5, 10, 30, 3, "#59607a");
  p.ell(19.5, 15, 13, 8.5, "#46548c");
  p.ell(19.5, 13, 11, 5.5, "#6676b4");
  p.ell(15, 10, 5, 1.8, "#a8b8f0");
  // sirena roja y azul
  p.rect(17, 5, 6, 3, f < 2 ? "#ff3d6e" : "#3d9cff");
  p.rect(18, 5, 2, 1, "#ffffff");
  // visor
  p.rect(10, 13, 20, 7, O);
  p.rect(11, 14, 18, 5, "#58102c");
  const x = 14 + [0, 4, 8, 4][f];
  p.rect(x - 2, 14, 7, 5, "#ff3d6e");
  p.rect(x, 15, 3, 3, "#ffd0dc");
  // cejas de chapa
  p.poly([8, 11, 19, 14, 19, 12, 9, 9], "#2c3460");
  p.poly([32, 11, 21, 14, 21, 12, 31, 9], "#2c3460");
  // franjas y garras
  for (let i = 13; i < 28; i += 4) p.rect(i, 21, 2, 1, "#ffd23f");
  for (const [a, s] of [[11, -1], [28, 1]]) {
    p.line(a, 22, a + s * 2, 25, "#8b95bc", 2);
    p.rect(a + s * 2 - 1, 26, 4, 1, "#ff3d6e");
  }
  return p.outline();
}

/** pico de cristal inclinado */
function shard(p: Pix, x: number, y: number, h: number, lean: number) {
  p.poly([x - 3, y, x + lean, y - h, x + 3.5, y], "#5ad0e0");
  p.poly([x - 3, y, x + lean, y - h, x, y], "#c8fcff");
}

/** gólem de cristal: 40x34; f = 0,1 paso, 2 carga (brilla) */
function golemPix(f: number): Pix {
  const p = new Pix(40, 34);
  const step = f === 1 ? 1 : 0;
  const dip = f === 2 ? 2 : step;
  p.rect(10, 26 + step, 8, 6 - step, "#3c4a7a");
  p.rect(23, 26, 8, 6 + (step ? -1 : 0), "#4a5a90");
  shard(p, 12, 12 + dip, 10, -3);
  shard(p, 19, 10 + dip, 9, -1);
  shard(p, 27, 11 + dip, 7, 1);
  p.poly([7, 14 + dip, 13, 8 + dip, 29, 8 + dip, 35, 15 + dip, 31, 28, 11, 28], "#5668a8");
  p.poly([9, 14 + dip, 14, 10 + dip, 28, 10 + dip, 24, 15 + dip, 12, 17 + dip], "#7c90d0");
  // corazón de cristal
  p.poly([17, 20, 21, 17, 25, 20, 21, 26], f === 2 ? "#ffffff" : "#5ad0e0");
  p.poly([19, 20, 21, 19, 23, 20, 21, 23], f === 2 ? "#ffd0ff" : "#e8fcff");
  // cabeza
  p.rect(26, 11 + dip, 11, 9, O);
  p.rect(27, 12 + dip, 9, 7, "#6a7cbc");
  p.rect(27, 12 + dip, 9, 2, "#8a9ce0");
  const eyeC = f === 2 ? "#ff3d8a" : "#9cfcff";
  p.rect(29, 15 + dip, 3, 2, eyeC);
  p.rect(34, 15 + dip, 2, 2, eyeC);
  // puños
  for (const [x, y, c] of [[4, 22, "#4a5a90"], [34, 24, "#6a7cbc"]] as const) {
    p.ell(x + 1, y + dip, 4.5, 4.5, c);
    shard(p, x + 1, y + dip - 2, 5, x < 20 ? -2 : 2);
  }
  return p.outline();
}

/** yeti: 36x38; f = 0,1 quieto, 2 en el aire */
function yetiPix(f: number): Pix {
  const p = new Pix(36, 38);
  const fur = "#e8f4ff";
  const shade = "#a8c4ec";
  const b = f === 1 ? 1 : 0;
  const air = f === 2;
  for (const x of [9, 22]) {
    p.rect(x, 29, 6, air ? 5 : 7, shade);
    p.ell(x + (x > 15 ? 4 : 2), air ? 33 : 35, 4.5, 1.8, "#6a8cc8");
  }
  // brazos: abajo, o arriba al saltar
  for (const s of [-1, 1]) {
    const x = (v: number) => 17.5 + s * v;
    if (air) {
      p.line(x(9) - 2, 17, x(13) - 2, 8, shade, 5);
      p.ell(x(13), 8, 3.5, 3.5, "#6a8cc8");
    } else {
      p.line(x(9) - 2, 18, x(13) - 2, 26 + b, shade, 5);
      p.ell(x(13), 29 + b, 4, 3.5, "#6a8cc8");
    }
  }
  p.ell(17.5, 22 + b, 11, 10.5, fur);
  p.ell(17.5, 12 + b, 9, 8, fur);
  p.ell(17.5, 26 + b, 6, 5, "#c8dcf8");
  // mechones
  for (const [x, y] of [[7, 20], [28, 22], [9, 28], [26, 29], [13, 5]]) p.poly([x, y + b, x + 4, y + b, x + 1, y + 4 + b], shade);
  // cuernos
  for (const s of [-1, 1]) {
    const x = (v: number) => 17.5 + s * v;
    p.poly([x(6), 8 + b, x(12), 2 + b, x(9), 11 + b], "#ffcf70");
  }
  // cara
  p.ell(19, 13 + b, 6.5, 5.5, "#7aa0e0");
  eye(p, 15, 11 + b);
  eye(p, 21, 11 + b);
  p.line(14, 9 + b, 18, 11 + b, O);
  p.line(24, 9 + b, 20, 11 + b, O);
  p.rect(16, 16 + b, 8, air ? 4 : 2, "#3c1c40");
  p.rect(17, 16 + b, 1, 2, "#ffffff");
  p.rect(22, 16 + b, 1, 2, "#ffffff");
  return p.outline();
}

/** pulpo orbital: 44x34; f = 0..3 (tentáculos) */
function octopusPix(f: number): Pix {
  const p = new Pix(44, 34);
  const body = "#d75cff";
  const dark = "#8a2cb8";
  for (let i = 0; i < 6; i++) {
    let x = 11 + i * 4.2;
    const out = (i - 2.5) * 0.8;
    for (let k = 0; k < 14; k++) {
      x += out * (k / 14) + Math.sin(k * 0.6 + (f * Math.PI) / 2 + i * 1.7) * 0.7;
      p.rect(Math.round(x), 17 + k, k < 7 ? 3 : 2, 1, i % 2 ? body : dark);
      if (k % 3 === 2 && k < 12) p.set(x + 1, 17 + k, "#ffc8f8");
    }
  }
  p.ell(21.5, 12, 12, 10.5, body);
  p.ell(21.5, 17, 11, 4, dark);
  p.ell(17, 6, 5, 2.5, "#f0a8ff");
  p.rect(15, 4, 3, 1, "#ffffff");
  // casco orbital: anillo
  for (let a = 0; a < 90; a++) {
    const t = (a / 90) * Math.PI * 2;
    const x = 21.5 + Math.cos(t) * 18;
    const y = 12 + Math.sin(t) * 4 - Math.cos(t) * 2;
    // por detrás queda tapado
    if (Math.sin(t) < 0 && p.get(Math.round(x), Math.round(y))) continue;
    p.rect(x, y, 1, 2, (a + f * 4) % 16 < 4 ? "#ffffff" : "#6ae0ff");
  }
  for (const x of [14, 24]) {
    p.ell(x + 2, 11, 3.6, 3.8, "#ffffff");
    p.rect(x + 2, 10, 3, 4, O);
    p.set(x + 3, 10, "#ffffff");
  }
  p.line(12, 5, 18, 7, dark, 2);
  p.line(31, 5, 25, 7, dark, 2);
  p.rect(19, 17, 6, 2, O);
  return p.outline();
}

/** máquina central: 48x40; f = 0..3 (anillo y reactor) */
function corePix(f: number): Pix {
  const p = new Pix(48, 40);
  const cx = 23.5;
  const cy = 19;
  // propulsores
  for (const x of [12, 31]) {
    p.rect(x, 30, 6, 4, "#8b95bc");
    p.rect(x + 1, 34, 4, 2 + (f % 2) * 2, "#6affff");
    p.rect(x + 2, 34, 2, 2, "#ffffff");
  }
  // alas blindadas
  for (const s of [-1, 1]) {
    const x = (v: number) => cx + s * v;
    p.poly([x(12), 10, x(22), 4, x(21), 15, x(14), 20], "#5a3c90");
    p.poly([x(13), 22, x(22), 25, x(19), 32, x(11), 28], "#3c2866");
    p.line(x(14), 11, x(21), 6, "#ff4dd8");
  }
  p.poly([14, 6, 33, 6, 39, 19, 33, 32, 14, 32, 8, 19], "#c8d0f0");
  p.poly([16, 8, 31, 8, 36, 19, 31, 30, 16, 30, 11, 19], "#46386c");
  // anillo giratorio de energía
  for (let a = 0; a < 80; a++) {
    const t = (a / 80) * Math.PI * 2;
    const on = (a + f * 5) % 20 < 12;
    p.rect(cx + Math.cos(t) * 9.5, cy + Math.sin(t) * 9.5, 2, 2, on ? "#ffb02e" : "#7a4a20");
  }
  // ojo central (mira a la derecha)
  p.ell(cx, cy, 7, 7, O);
  p.ell(cx + 1, cy, 5, 5, "#ff3d4e");
  p.ell(cx + 2, cy, 3, 3, f % 2 ? "#ffe680" : "#ffb02e");
  p.rect(cx + 2, cy - 2, 2, 4, "#ffffff");
  // cañón lateral
  p.rect(35, 25, 11, 6, "#8b95bc");
  p.rect(35, 25, 11, 1, "#e4e9ff");
  p.rect(44, 24, 3, 8, "#ff9a2e");
  // corona
  p.rect(22, 1, 4, 5, "#c8d0f0");
  p.rect(22, 1, 4, 2, f < 2 ? "#6affff" : "#ff4dd8");
  p.poly([15, 6, 17, 2, 20, 6], "#ffb02e");
  p.poly([28, 6, 31, 2, 33, 6], "#ffb02e");
  return p.outline();
}

const BOSS_PIX: Record<BossKind, [frames: number, paint: (f: number) => Pix, feet: number]> = {
  // feet = filas libres debajo de los pies
  drone: [4, dronePix, 2],
  golem: [3, golemPix, 2],
  yeti: [3, yetiPix, 2],
  octopus: [4, octopusPix, 2],
  core: [4, corePix, 3],
};

/** cuadro de un jefe para el editor y el selector */
export const bossPix = (kind: BossKind): Pix => BOSS_PIX[kind][1](0);

interface Strip {
  /** [mirando a la derecha, a la izquierda] */
  img: HTMLCanvasElement[][];
  /** siluetas blancas para el golpe */
  white: HTMLCanvasElement[][] | null;
  feet: number;
}

const cache: Partial<Record<EntityKind, Strip>> = {};

function strip(kind: EntityKind, n: number, paint: (f: number) => Pix, feet: number, flash = false): Strip {
  const pix = Array.from({ length: n }, (_, f) => paint(f));
  return {
    img: [pix.map((p) => p.canvas()), pix.map((p) => p.canvas(true))],
    white: flash ? [pix.map((p) => p.canvas(false, "#ffffff")), pix.map((p) => p.canvas(true, "#ffffff"))] : null,
    feet,
  };
}

function build(kind: EntityKind): Strip {
  if (kind === "walker") return strip(kind, 4, walkerPix, 1);
  if (kind === "flyer") return strip(kind, 4, flyerPix, 2);
  if (kind === "jumper") return strip(kind, 3, jumperPix, 2);
  if (kind === "shot") return strip(kind, 2, shotPix, 0);
  if (kind === "sawH" || kind === "sawV") return strip(kind, 4, sawPix, 0);
  if (kind === "movingH" || kind === "movingV") return strip(kind, 2, (f) => platformPix(kind === "movingV", f), 0);
  const [n, paint, feet] = BOSS_PIX[kind as BossKind];
  return strip(kind, n, paint, feet, true);
}

const get = (kind: EntityKind): Strip => (cache[kind] ??= build(kind));

function glow(ctx: CanvasRenderingContext2D, color: string, alpha: number, cx: number, cy: number, r: number) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(cx - r), Math.round(cy - r / 2), Math.round(r * 2), Math.round(r));
  ctx.fillRect(Math.round(cx - r / 2), Math.round(cy - r), Math.round(r), Math.round(r * 2));
  ctx.globalAlpha = 1;
}

/** rayo del láser: aviso que parpadea antes de disparar */
function laser(ctx: CanvasRenderingContext2D, e: Entity, x: number, y: number, w: number, h: number, time: number) {
  const top = y + h;
  const len = Math.round(h * e.d);
  const u = Math.max(1, Math.round(w / 16));
  const cx = x + Math.round(w / 2);
  const { period, on } = ENTITY.laser;
  const t = e.t % period;
  if (laserOn(e)) {
    const wob = Math.floor(time * 24) % 2;
    ctx.fillStyle = "#ff2e6a";
    ctx.globalAlpha = 0.28;
    ctx.fillRect(cx - u * (4 + wob), top, u * (8 + wob * 2), len);
    ctx.globalAlpha = 1;
    ctx.fillRect(cx - u * 2, top, u * 4, len);
    ctx.fillStyle = "#ffe8f0";
    ctx.fillRect(cx - u, top, u * 2, len);
    // chispas que bajan por el rayo y donde pega
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < e.d; i++) ctx.fillRect(cx - u * 3, top + Math.round(((time * 3 + i / Math.max(1, e.d)) % 1) * Math.max(0, len - u)), u * 6, u);
    glow(ctx, "#ff8fb0", 0.85, cx, top + len, u * (4 + wob * 2));
    glow(ctx, "#ffffff", 0.9, cx, top, u * 3);
    return;
  }
  const left = period - on - t;
  const warn = left < 0.7;
  const blink = warn && Math.floor(left * 12) % 2 === 0;
  ctx.fillStyle = "#ff2e6a";
  ctx.globalAlpha = blink ? 0.85 : warn ? 0.3 : 0.18;
  const gap = u * 6;
  const shift = Math.round(time * 20 * u) % gap;
  for (let i = shift; i < len; i += gap) ctx.fillRect(cx - (blink ? u : u >> 1), top + i, blink ? u * 2 : u, Math.min(u * 3, len - i));
  ctx.globalAlpha = 1;
  if (warn) glow(ctx, blink ? "#ffffff" : "#ff2e6a", 0.8, cx, top, u * (2 + (0.7 - left) * 6));
}

/** x, y, w, h = la caja de la entidad en px del dispositivo (láser: la celda del emisor) */
export function drawEntity(ctx: CanvasRenderingContext2D, e: Entity, x: number, y: number, w: number, h: number, time: number): void {
  const kind = e.kind;
  if (kind === "laser") return laser(ctx, e, x, y, w, h, time);
  if (kind === "cannonL" || kind === "cannonR") {
    // la celda ya está dibujada: acá solo la carga antes de disparar y el fogonazo
    const dir = kind === "cannonL" ? -1 : 1;
    const left = ENTITY.cannon.period - e.t;
    const mouth = x + w / 2 + dir * w * 0.55;
    if (left < 0.5) glow(ctx, "#ffd23f", 0.4 + (0.5 - left), mouth, y + h / 2, w * (0.08 + (0.5 - left) * 0.35));
    else if (e.t < 0.12) glow(ctx, "#ffffff", 0.9, mouth, y + h / 2, w * 0.35);
    return;
  }
  /** px del dispositivo por píxel del dibujo */
  const u = w / (e.w * 16);
  const s = get(kind);
  const side = e.dir > 0 ? 0 : 1;
  let f = 0;
  let sx = 1;
  let sy = 1;
  let ox = 0;
  const clock = e.t + e.id * 0.37;
  if (kind === "walker") f = Math.floor(clock * 8) % 4;
  else if (kind === "flyer") f = Math.floor(clock * 11) % 4;
  else if (kind === "jumper") {
    if (e.vy !== 0) {
      f = 2;
      const k = Math.min(1, Math.abs(e.vy) / ENTITY.jumper.jump);
      sx = 1 - 0.14 * k;
      sy = 1 + 0.18 * k;
    } else if (e.cool > ENTITY.jumper.wait - 0.3) {
      f = 1;
      sx = 1.14;
      sy = 0.86;
    } else sy = 1 + Math.sin(clock * 5) * 0.04;
  } else if (kind === "shot") f = Math.floor(time * 16) % 2;
  else if (kind === "sawH" || kind === "sawV") f = Math.floor(time * 20) % 4;
  else if (kind === "movingH" || kind === "movingV") f = Math.floor(time * 6) % 2;
  else if (kind === "drone") f = Math.floor(time * 10) % 4;
  else if (kind === "golem") {
    const t = e.t % 4;
    if (t >= 2.4 && t < 3) {
      f = 2;
      ox = Math.sin(time * 60) * u;
    } else f = Math.floor(e.t * (t >= 3 ? 10 : 4)) % 2;
  } else if (kind === "yeti") {
    f = e.vy !== 0 ? 2 : Math.floor(time * 2) % 2;
    // se agacha antes de saltar
    if (!e.vy && e.cool > 1.05) {
      sx = 1.1;
      sy = 0.9;
    }
  } else if (kind === "octopus") f = Math.floor(time * 7) % 4;
  else {
    f = Math.floor(time * 8) % 4;
    const left = ENTITY.cannon.period - e.cool;
    if (left < 0.6) ox = Math.sin(time * 70) * u * 0.7;
  }

  const frames = s.white && e.hurtT > 0 && Math.floor(e.hurtT * 14) % 2 ? s.white : s.img;
  const img = frames[side][f];
  const dw = Math.round(img.width * u * sx);
  const dh = Math.round(img.height * u * sy);
  const dx = Math.round(x + w / 2 - dw / 2 + ox);
  let dy: number;
  if (kind === "movingH" || kind === "movingV") dy = y;
  else if (kind === "sawH" || kind === "sawV" || kind === "shot" || kind === "flyer" || kind === "octopus" || kind === "drone") dy = Math.round(y + h / 2 - dh / 2);
  else dy = Math.round(y + h + s.feet * u * sy - dh);
  ctx.drawImage(img, dx, dy, dw, dh);

  // carga del cañón de la máquina central
  if (kind === "core" && ENTITY.cannon.period - e.cool < 0.6) {
    const k = 1 - Math.max(0, ENTITY.cannon.period - e.cool) / 0.6;
    glow(ctx, "#ffd23f", 0.8, x + w / 2 + e.dir * w * 0.55, y + h - 0.6 * 16 * u, u * (2 + k * 6));
  }
}
