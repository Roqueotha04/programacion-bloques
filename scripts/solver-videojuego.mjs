/* Solucionador de la Aventura: juega cada nivel con el step() real y sin poderes.

   node scripts/solver-videojuego.mjs                 todos los niveles
   node scripts/solver-videojuego.mjs w1 w3n2         un mundo o un nivel
     --tiempo      muestra tiempos y estados explorados
     --limite=12   segundos como mucho por búsqueda
     --sindanio    no vale recibir golpes (prueba la estrella de no perder vidas)
     --test        niveles de prueba del propio solucionador (solver-videojuego-casos.mjs)

   Que diga MAL no demuestra que el nivel sea imposible: mirar el punto más lejano. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(here, "..", "lib", "videojuego");
const require = createRequire(import.meta.url);

/** transpila el motor a una carpeta temporal y devuelve require sobre ella */
export function loadEngine() {
  const ts = require("typescript");
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "solver-vj-"));
  process.on("exit", () => fs.rmSync(out, { recursive: true, force: true }));
  fs.mkdirSync(path.join(out, "aventura"));
  const aventura = fs.readdirSync(path.join(src, "aventura")).map((f) => `aventura/${f.replace(/\.ts$/, "")}`);
  for (const name of ["config", "pieces", "level", "physics", "entities", "powers", ...aventura]) {
    const code = fs.readFileSync(path.join(src, `${name}.ts`), "utf8");
    const js = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
    fs.writeFileSync(path.join(out, `${name}.js`), js.outputText);
  }
  return createRequire(path.join(out, "x.js"));
}

const load = loadEngine();
const { STEP } = load("./config.js");
const { createWorld, step, cloneWorld, bossOf } = load("./physics.js");
const { pieceByChar, blocks, isBoss } = load("./pieces.js");
const { findAll } = load("./level.js");

/* ---------- mapa de distancias (guía de la búsqueda) ---------- */

const UMAX = 8; // celdas que todavía puede subir
const DOORS = { R: "red", B: "blue", Y: "yellow" };
const KEYS = { r: "red", b: "blue", y: "yellow" };

/** grafo (celda, impulso, llaves, botón, gemas) desde el inicio, y distancia de cada estado al objetivo.
    target: {gems: Pos[], cell?: Pos} (sin cell, la meta). relaxed: se puede subir sin límite */
function distanceMap(level, target, relaxed) {
  const offs = [];
  let cells = 0;
  for (const z of level.zones) {
    offs.push(cells);
    cells += z.w * z.h;
  }
  const all = level.zones.map((z) => z.rows.join("")).join("");
  const colors = Object.keys(KEYS).filter((ch) => all.includes(ch)).map((ch) => KEYS[ch]);
  const swBit = all.includes("o") ? 1 << colors.length : 0;
  const gemShift = colors.length + (swBit ? 1 : 0);
  const gemAt = new Map(target.gems.map((g, i) => [offs[g.zone] + g.y * level.zones[g.zone].w + g.x, 1 << (gemShift + i)]));
  const gemAll = ((1 << target.gems.length) - 1) << gemShift;
  const masks = 1 << (gemShift + target.gems.length);
  const U = relaxed ? 1 : UMAX + 1;

  // recorrido de plataformas móviles y portales
  const tracks = level.zones.map(() => new Set());
  const world = createWorld(level);
  world.ents.forEach((list, zi) => {
    const W = level.zones[zi].w;
    for (const e of list) {
      if (e.kind === "movingH") for (let x = e.hx; x <= e.hx + e.d + 1; x++) tracks[zi].add(e.hy * W + x);
      if (e.kind === "movingV") for (let y = e.hy - e.d; y <= e.hy; y++) for (let x = e.hx; x <= e.hx + 1; x++) tracks[zi].add(y * W + x);
    }
  });
  const portals = new Map();
  for (const ch of "1234") {
    const p = findAll(level, ch);
    if (p.length === 2) p.forEach((a, i) => portals.set(offs[a.zone] + a.y * level.zones[a.zone].w + a.x, p[1 - i]));
  }

  const ch = (zi, x, y) => world.zones[zi][y]?.[x] ?? ".";
  const solid = (zi, x, y, m) => {
    if (x < 0 || x >= level.zones[zi].w) return true;
    const c = ch(zi, x, y);
    if (DOORS[c]) return !(m & (1 << colors.indexOf(DOORS[c])));
    return blocks(pieceByChar(c), !!(m & swBit));
  };
  /** impulso que da estar en esa celda, o -1 si está en el aire */
  const support = (zi, x, y, m) => {
    const z = level.zones[zi];
    const low = z.lowGravity ? 2 : 0;
    if (ch(zi, x, y) === "T") return 6 + low;
    for (let r = y + 1; r <= y + 7 && r < z.h; r++) {
      if (ch(zi, x, r) === "F") return UMAX;
      if (solid(zi, x, r, m)) break;
    }
    const below = ch(zi, x, y + 1);
    if (below === "M" && !relaxed) return 2;
    if (tracks[zi].has((y + 1) * z.w + x) || below === "=" || (y + 1 < z.h && x >= 0 && solid(zi, x, y + 1, m))) return 4 + low;
    return -1;
  };

  const size = cells * U * masks;
  const index = new Int32Array(size).fill(-1);
  const nodes = [];
  const from = [], to = [], cost = [];
  const goals = [];
  const add = (cell, u, m) => {
    const k = (cell * U + u) * masks + m;
    if (index[k] < 0) {
      index[k] = nodes.length;
      nodes.push(k);
    }
    return index[k];
  };
  const zoneOfCell = (cell) => {
    let zi = offs.length - 1;
    while (offs[zi] > cell) zi--;
    return zi;
  };
  const goalCell = target.cell && offs[target.cell.zone] + target.cell.y * level.zones[target.cell.zone].w + target.cell.x;

  /** entra en (x, y): efectos de lo que hay ahí; devuelve el nodo o -1 */
  const enter = (zi, x, y, u, m, prev) => {
    const z = level.zones[zi];
    if (y < -4 || y >= z.h || x < 0 || x >= z.w) return -1;
    y = Math.max(0, y);
    if (solid(zi, x, y, m)) return -1;
    let c = ch(zi, x, y);
    if (c === "^" || c === "L") return -1;
    let cell = offs[zi] + y * z.w + x;
    if (KEYS[c]) m |= 1 << colors.indexOf(KEYS[c]);
    if (c === "o" && prev !== "o") m ^= swBit;
    m |= gemAt.get(cell) ?? 0;
    const out = portals.get(cell);
    if (out) {
      zi = out.zone;
      x = out.x;
      y = out.y;
      cell = offs[zi] + y * level.zones[zi].w + x;
    }
    if (c === "G" && !target.cell && (m & gemAll) !== gemAll) return -1;
    const s = support(zi, x, y, m);
    return add(cell, relaxed ? 0 : Math.max(u, s, 0), m);
  };

  const s = findAll(level, "S")[0];
  add(offs[s.zone] + s.y * level.zones[s.zone].w + s.x, 0, 0);
  for (let i = 0; i < nodes.length; i++) {
    const k = nodes[i];
    const m = k % masks;
    const cu = (k - m) / masks;
    const u = cu % U;
    const cell = (cu - u) / U;
    const zi = zoneOfCell(cell);
    const z = level.zones[zi];
    const x = (cell - offs[zi]) % z.w;
    const y = ((cell - offs[zi]) / z.w) | 0;
    const c = ch(zi, x, y);
    if ((m & gemAll) === gemAll && (target.cell ? cell === goalCell : c === "G")) goals.push(i);
    const sup = support(zi, x, y, m);
    const grounded = sup >= 0;
    const edge = (dx, dy, nu, w) => {
      const n = enter(zi, x + dx, y + dy, nu, m, c);
      if (n >= 0) {
        from.push(i);
        to.push(n);
        cost.push(w);
      }
    };
    const rise = Math.max(u, sup);
    if (relaxed) {
      edge(1, 0, 0, 2);
      edge(-1, 0, 0, 2);
      edge(0, 1, 0, 2);
      edge(0, -1, 0, grounded ? 2 : 5);
      continue;
    }
    const air = grounded || rise > 0 ? 2 : 3;
    edge(1, 0, grounded ? sup : rise, air);
    edge(-1, 0, grounded ? sup : rise, air);
    edge(0, 1, 0, 1);
    if (rise > 0) edge(0, -1, rise - 1, 2);
    if (!grounded && rise === 0) {
      edge(1, 1, 0, 2);
      edge(-1, 1, 0, 2);
    }
  }

  // Dijkstra al revés (costos chicos: baldes)
  const n = nodes.length;
  const head = new Int32Array(n).fill(-1);
  const next = new Int32Array(from.length);
  for (let e = 0; e < from.length; e++) {
    next[e] = head[to[e]];
    head[to[e]] = e;
  }
  const dist = new Float64Array(n).fill(Infinity);
  const buckets = [goals.slice()];
  for (const g of goals) dist[g] = 0;
  for (let d = 0; d < buckets.length; d++)
    for (const v of buckets[d] ?? [])
      if (dist[v] === d)
        for (let e = head[v]; e >= 0; e = next[e]) {
          const a = from[e];
          const nd = d + cost[e];
          if (nd < dist[a]) {
            dist[a] = nd;
            (buckets[nd] ??= []).push(a);
          }
        }

  const lookup = (zi, x, y, u, m) => {
    const z = level.zones[zi];
    if (x < 0 || x >= z.w || y < 0 || y >= z.h) return Infinity;
    const base = (offs[zi] + y * z.w + x) * U;
    const at = (v) => {
      const i = index[(base + v) * masks + m];
      return i < 0 ? Infinity : dist[i];
    };
    if (relaxed) return at(0);
    // el impulso exacto, o el más parecido por debajo (y si no, por arriba)
    for (let v = u; v >= 0; v--) if (at(v) < Infinity) return at(v);
    for (let v = u + 1; v < U; v++) if (at(v) < Infinity) return at(v) + 2;
    return Infinity;
  };

  return {
    reachable: n > 0 && dist[0] < Infinity,
    /** distancia desde el estado del mundo (en celdas, aproximada) */
    of(w) {
      const p = w.player;
      const z = level.zones[w.zone];
      const x = Math.floor(p.x + w.tuning.width / 2);
      const y = Math.max(0, Math.min(z.h - 1, Math.floor(p.y + p.h - 0.5)));
      let m = 0;
      colors.forEach((c, i) => w.keys.includes(c) && (m |= 1 << i));
      if (w.switched) m |= swBit;
      target.gems.forEach((g, i) => w.zones[g.zone][g.y][g.x] !== "*" && (m |= 1 << (gemShift + i)));
      const u = relaxed || p.grounded ? 0 : p.vy < 0 ? Math.min(UMAX, Math.round((p.vy * p.vy) / 100)) : 0;
      const uu = !relaxed && p.grounded ? 4 : u;
      let best = lookup(w.zone, x, y, uu, m);
      if (best === Infinity)
        for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1], [0, 2]]) best = Math.min(best, lookup(w.zone, x + dx, y + dy, uu, m) + 3);
      return best / 2;
    },
  };
}

/* ---------- búsqueda ---------- */

const act = (dir, run, jump = 0, down = false) => ({ dir, run, jump, down });
/* jump: 0 suelto, 1 apretado, 2 toque corto */
const ACTIONS = [
  act(1, true), act(1, true, 1), act(1, false), act(1, false, 1), act(0, false), act(0, false, 1),
  act(-1, false), act(-1, false, 1), act(-1, true), act(-1, true, 1),
  act(1, true, 2), act(-1, true, 2), act(1, false, 2), act(-1, false, 2), act(0, false, 2),
  act(1, true, 0, true), act(-1, true, 0, true), act(0, false, 1, true),
];
const TAP = 3; // pasos de un toque corto

function apply(w, a, held, steps, onStep) {
  const input = {
    left: a.dir < 0, right: a.dir > 0, down: a.down, run: a.run, jump: a.jump > 0, dash: false, dashPressed: false,
    // apretar de nuevo: si no venía apretado, o ya está en el piso
    jumpPressed: a.jump > 0 && (!held || w.player.grounded),
  };
  for (let i = 0; i < steps && w.status === "play"; i++) {
    if (a.jump === 2 && i === TAP) input.jump = false;
    step(w, input, STEP);
    for (const ev of w.events) onStep(ev);
  }
  return a.jump === 1;
}

class Heap {
  list = [];
  push(item) {
    const l = this.list;
    let i = l.push(item) - 1;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (l[up].pri <= item.pri) break;
      l[i] = l[up];
      i = up;
    }
    l[i] = item;
  }
  pop() {
    const l = this.list;
    const top = l[0];
    const last = l.pop();
    if (l.length) {
      let i = 0;
      for (;;) {
        let c = i * 2 + 1;
        if (c >= l.length) break;
        if (c + 1 < l.length && l[c + 1].pri < l[c].pri) c++;
        if (l[c].pri >= last.pri) break;
        l[i] = l[c];
        i = c;
      }
      l[i] = last;
    }
    return top;
  }
}

const q = (v, k) => Math.round(v * k);

function stateKey(w, held, grid, taken) {
  const p = w.player;
  let k = `${w.zone},${q(p.x, grid)},${q(p.y, grid)},${q(p.vx, 0.4)},${q(p.vy, 0.2)},${+p.grounded}${+held}${+(p.slideT > 0)}${+(p.invulnT > 0)}${+w.switched}${w.portalLock ?? ""},${w.keys.join("")},${taken}`;
  for (const e of w.ents[w.zone]) {
    const boss = isBoss(e.kind);
    if (!boss && (Math.abs(e.x - p.x) > 10 || Math.abs(e.y - p.y) > 8)) continue;
    if (e.dead) k += `|${e.id}x`;
    else if (e.kind === "movingH" || e.kind === "movingV" || e.kind === "sawH" || e.kind === "sawV") k += `|${q(e.x, 1.5)},${q(e.y, 1.5)},${q(e.x - e.px, 1000) || q(e.y - e.py, 1000)}`;
    else if (e.kind === "laser") k += `|l${q(e.t % 3, 3)}`;
    else if (e.kind === "cannonL" || e.kind === "cannonR") k += `|c${q(e.t, 2)}`;
    else k += `|${e.id}:${q(e.x, 1)},${q(e.y, 1)},${e.dir}${boss ? `,${e.hp},${q(e.t % 20, 2)}` : ""}`;
  }
  return k;
}

/** busca una partida que junte esas gemas y llegue a la meta */
function search(level, gems, opts, attempt) {
  const start = Date.now();
  const make = (target) => {
    const m = distanceMap(level, target, false);
    if (m.reachable) return m;
    const r = distanceMap(level, target, true);
    r.loose = true;
    return r;
  };
  const toGoal = make({ gems });
  const first = createWorld(level, { powers: [] });
  const boss = bossOf(first);
  let toBoss = null;
  if (boss) {
    const e = boss.entity;
    toBoss = make({ gems: [], cell: { zone: boss.zone, x: Math.floor(e.hx + e.w / 2), y: Math.floor(e.hy + e.h - 0.5) } });
  }
  const taken = (w) => gems.reduce((m, g, i) => m | (w.zones[g.zone][g.y][g.x] !== "*" ? 1 << i : 0), 0);
  const heuristic = (w) => {
    const alive = boss && w.ents[boss.zone].find((e) => isBoss(e.kind) && !e.dead);
    if (!alive) return Math.min(toGoal.of(w), 1e5);
    const left = gems.length - [...taken(w).toString(2)].filter((c) => c === "1").length;
    const base = 500 + alive.hp * 100 + left * 20;
    const p = w.player;
    const dx = Math.abs(p.x + w.tuning.width / 2 - (alive.x + alive.w / 2));
    if (w.zone !== boss.zone || dx > 14) return base + 30 + Math.min(toBoss.of(w), 1e5);
    // en la arena: acercarse y ponerse arriba (recién golpeado, da igual)
    if (alive.hurtT > 0) return base + 8;
    return base + dx * 0.5 + Math.max(0, p.y + p.h - alive.y) * 2;
  };

  const visits = new Map();
  const coarse = (w) => `${w.zone},${w.player.x | 0},${w.player.y | 0},${w.keys.length}${+w.switched}${taken(w)},${boss ? (bossOf(w)?.entity.hp ?? 0) : ""}`;
  const priority = (n) => n.h + n.g * attempt.gw + (visits.get(n.c) ?? 0) * attempt.novelty + n.w.damage * 80;
  const heap = new Heap();
  const seen = new Set();
  const push = (w, parent, a, held) => {
    const key = stateKey(w, held, attempt.grid, taken(w));
    if (seen.has(key)) return;
    seen.add(key);
    const n = { w, parent, a, held, g: parent ? parent.g + 1 : 0, h: heuristic(w), c: coarse(w) };
    n.pri = priority(n);
    n.at = n.pri;
    heap.push(n);
  };
  push(first, null, null, false);
  let best = heap.list[0];
  let expanded = 0;
  let fell = null;
  const done = (extra) => ({ ...extra, expanded, ms: Date.now() - start, loose: !!toGoal.loose });

  while (heap.list.length) {
    const node = heap.pop();
    const now = priority(node);
    if (now > node.pri + 3) {
      node.pri = now;
      heap.push(node);
      continue;
    }
    // el punto más lejano, mejor uno apoyado (no en medio de un pozo)
    if (node.w.player.grounded && (node.h < best.h || !best.w.player.grounded)) best = node;
    visits.set(node.c, (visits.get(node.c) ?? 0) + 1);
    if (++expanded > attempt.max || (expanded % 128 === 0 && Date.now() - start > attempt.ms)) break;
    const p = node.w.player;
    for (const a of ACTIONS) {
      // deslizarse solo corriendo en el piso; bajar solo parado
      if (a.down && !p.grounded) continue;
      if (a.down && !a.jump && Math.abs(p.vx) <= node.w.tuning.walkSpeed) continue;
      // en el aire el toque corto es igual a soltar
      if (a.jump === 2 && !p.grounded && p.coyoteT <= 0) continue;
      const w = cloneWorld(node.w);
      let lost = false;
      const held = apply(w, a, node.held, attempt.steps, (ev) => {
        if (ev.type === "fall" || ev.type === "lava" || ev.type === "die") lost = true;
      });
      if (lost || w.status === "dying") {
        if (!fell || node.h < fell.h) fell = node;
        continue;
      }
      if (opts.noDamage && w.damage) continue;
      if (w.status === "won") {
        if (taken(w) !== (1 << gems.length) - 1) continue;
        const path = [{ a, steps: attempt.steps }];
        for (let n = node; n.parent; n = n.parent) path.push({ a: n.a, steps: attempt.steps });
        path.reverse();
        // repetición desde cero: la partida encontrada tiene que ser real
        const check = createWorld(level, { powers: [] });
        let held2 = false;
        for (const s of path) held2 = apply(check, s.a, held2, s.steps, () => {});
        if (check.status !== "won") throw new Error("la repetición no gana: cloneWorld o step() no son deterministas");
        return done({ ok: true, path, time: check.time, damage: check.damage, gems: check.gems });
      }
      push(w, node, a, held);
    }
  }
  return done({ ok: false, best: best.w, fell: fell?.w, exhausted: !heap.list.length });
}

function solveFor(level, gems, opts) {
  const ms = opts.limit * 1000;
  const attempts = [
    { steps: 18, grid: 3, gw: 0.15, novelty: 0.6, max: 60000, ms: ms * 0.4 },
    { steps: 12, grid: 5, gw: 0.05, novelty: 0.25, max: 200000, ms: ms * 0.6 },
  ];
  let r, total = 0, expanded = 0;
  for (const a of attempts) {
    r = search(level, gems, opts, a);
    total += r.ms;
    expanded += r.expanded;
    if (r.ok) break;
  }
  return { ...r, ms: total, expanded };
}

/** {ok, oneRun, runs: [{label, ...resultado}], ms} */
export function solve(level, { limit = 12, noDamage = false } = {}) {
  const opts = { limit, noDamage };
  const gems = findAll(level, "*");
  const all = solveFor(level, gems, opts);
  const runs = [{ label: gems.length ? `meta con las ${gems.length} gemas` : "meta", ...all }];
  if (!all.ok && gems.length) {
    runs.push({ label: "meta (sin pedir gemas)", ...solveFor(level, [], opts) });
    if (runs[1].ok)
      gems.forEach((g, i) => runs.push({ label: `gema ${i + 1} (zona ${g.zone}, x ${g.x}, y ${g.y}) y meta`, gem: g, ...solveFor(level, [g], opts) }));
  }
  const ok = all.ok || (runs.length > 1 && runs.slice(1).every((r) => r.ok));
  return { ok, oneRun: all.ok, runs, ms: runs.reduce((n, r) => n + r.ms, 0) };
}

/* ---------- informe ---------- */

function snippet(w) {
  const z = w.level.zones[w.zone];
  const p = w.player;
  const px = Math.floor(p.x + w.tuning.width / 2);
  const py = Math.floor(p.y + p.h - 0.5);
  const x0 = Math.max(0, Math.min(z.w - 48, px - 20));
  const y0 = Math.max(0, Math.min(z.h - 14, py - 8));
  const rows = w.rows.slice(y0, y0 + 14).map((r) => [...r.slice(x0, x0 + 48)]);
  const mark = (x, y, c) => {
    if (rows[y - y0]?.[x - x0] === ".") rows[y - y0][x - x0] = c;
  };
  for (const e of w.ents[w.zone]) mark(Math.floor(e.x + e.w / 2), Math.floor(e.y + e.h / 2), isBoss(e.kind) ? "&" : e.kind.startsWith("moving") ? "_" : "e");
  if (rows[py - y0]) rows[py - y0][px - x0] = "@";
  return [`      columnas ${x0} a ${x0 + rows[0].length - 1}  (@ jugador, _ plataforma, e enemigo, & jefe)`, ...rows.map((r, i) => `  ${String(y0 + i).padStart(3)} ${r.join("")}`)].join("\n");
}

export function report(id, level, r, timing) {
  const out = [];
  const ok = r.runs.find((x) => x.ok);
  const how = r.oneRun ? "las 3 gemas en una sola partida" : "gemas por separado (no encontró una partida con las 3)";
  const hits = r.runs.filter((x) => x.ok).reduce((n, x) => Math.max(n, x.damage), 0);
  out.push(`${r.ok ? "ok " : "MAL"} ${id}${r.ok ? `  ${how}; ${ok.time.toFixed(1)} s de juego, ${hits ? `${hits} golpe(s)` : "sin golpes"}` : ""}`);
  if (timing)
    for (const x of r.runs) out.push(`      ${x.ok ? "ok " : "no "} ${x.label}: ${(x.ms / 1000).toFixed(2)} s, ${x.expanded} estados`);
  if (!r.ok) {
    for (const x of r.runs.filter((x) => !x.ok)) {
      const w = x.best;
      const left = findAll(level, "*").filter((g) => w.zones[g.zone][g.y][g.x] === "*").length;
      const boss = bossOf(w);
      out.push(`    falla: ${x.label}${x.exhausted ? " (se agotaron todos los estados)" : " (se acabó el tiempo)"}`);
      if (x.loose) out.push("    OJO: ni la guía encuentra camino con saltos de hasta 4 celdas (¿algo muy alto, cerrado o sin llave?)");
      out.push(`    punto más lejano: zona ${w.zone}, x ${Math.floor(w.player.x)}, y ${Math.floor(w.player.y + w.player.h - 0.5)}; llaves [${w.keys}], gemas sin juntar ${left}${boss ? `, jefe con ${boss.entity.hp} golpes` : ""}`);
      out.push(snippet(w));
      // con la primera falla alcanza para arreglar
      break;
    }
    for (const x of r.runs.slice(1)) out.push(`      ${x.ok ? "se puede " : "NO PUDO "} ${x.label}`);
  }
  return out.join("\n");
}

/* ---------- línea de comandos ---------- */

async function main(argv) {
  const flags = argv.filter((a) => a.startsWith("--"));
  const names = argv.filter((a) => !a.startsWith("--"));
  const timing = flags.includes("--tiempo");
  const opts = { noDamage: flags.includes("--sindanio"), limit: Number(flags.find((f) => f.startsWith("--limite="))?.split("=")[1] ?? 12) };
  let list;
  if (flags.includes("--test")) {
    const { casos } = await import(pathToFileURL(path.join(here, "solver-videojuego-casos.mjs")));
    list = casos(load).filter((c) => !names.length || names.includes(c.id));
  } else {
    const bad = names.filter((n) => !/^w[1-5](n[1-8])?$/.test(n));
    if (bad.length) throw new Error(`No entiendo: ${bad.join(" ")} (se usa w1 o w1n3)`);
    const worlds = names.length ? [...new Set(names.map((n) => n[1]))] : ["1", "2", "3", "4", "5"];
    // solo se cargan los mundos pedidos: un error en otro no molesta
    list = worlds.flatMap((n) => load(`./aventura/mundo${n}.js`)[`mundo${n}`].levels).filter((l) => !names.length || names.some((n) => l.id === n || l.id.startsWith(`${n}n`)));
  }
  const { checkLevel } = load("./aventura/build.js");
  let failed = 0;
  const start = Date.now();
  for (const l of list) {
    if (!flags.includes("--test")) for (const problem of checkLevel(l)) console.log(`aviso ${l.id}: ${problem}`);
    const r = solve(l.level, opts);
    const good = l.expect === false ? !r.ok : r.ok;
    if (!good) failed++;
    console.log(report(l.expect === false ? `${l.id} (tiene que dar MAL)` : l.id, l.level, r, timing));
  }
  console.log(`\n${list.length - failed} de ${list.length} bien${timing ? ` en ${((Date.now() - start) / 1000).toFixed(1)} s` : ""}`);
  process.exitCode = failed || !list.length ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main(process.argv.slice(2));
