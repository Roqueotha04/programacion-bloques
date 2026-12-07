/* Lo que se mueve: enemigos, plataformas, sierras, láser, cañones, proyectiles y jefes.
   Datos planos y determinista; solo se simula la zona actual. Los choques con el jugador están en physics.ts. */
import { BOSS, ENTITY } from "./config";
import { EMPTY, blocks, isBoss, pieceByChar } from "./pieces";
import type { Entity, EntityKind, World } from "./types";

const EPS = 1e-6;

const wall = (rows: string[], switched: boolean, x: number, y: number): boolean =>
  x < 0 || x >= (rows[0]?.length ?? 0) || blocks(pieceByChar(rows[Math.floor(y)]?.[Math.floor(x)] ?? ""), switched);

/** sólido o plataforma fina: lo que sostiene a un enemigo */
const floor = (rows: string[], switched: boolean, x: number, y: number): boolean =>
  wall(rows, switched, x, y) || !!pieceByChar(rows[Math.floor(y)]?.[Math.floor(x)] ?? "")?.oneWay;

function make(id: number, kind: EntityKind, x: number, y: number, w: number, h: number, d = 0): Entity {
  return { id, kind, x, y, px: x, py: y, w, h, vx: 0, vy: 0, dir: -1, t: 0, cool: 0, hx: x, hy: y, d, hp: isBoss(kind) ? BOSS.hp : 1, hurtT: 0, dead: false };
}

/** pasos libres (hasta max) para algo de `wide` celdas que avanza desde (x, y) hacia (dx, dy) */
function free(rows: string[], x: number, y: number, dx: number, dy: number, max: number, wide = 1): number {
  const open = (cx: number, cy: number) => cy >= 0 && cy < rows.length && !wall(rows, false, cx, cy);
  let n = 0;
  while (n < max) {
    const cy = y + dy * (n + 1);
    // de costado solo importa la celda nueva del borde de adelante
    if (dx ? !open(x + dx * (n + 1), cy) : !Array.from({ length: wide }, (_, i) => x + i).every((cx) => open(cx, cy))) break;
    n++;
  }
  return n;
}

function spawn(rows: string[], kind: EntityKind, id: number, c: number, r: number): Entity {
  if (isBoss(kind)) {
    const [w, h] = BOSS.size[kind];
    return make(id, kind, c + 0.5 - w / 2, r + 1 - h, w, h);
  }
  const standing = (w: number, h: number) => make(id, kind, c + 0.5 - w / 2, r + 1 - h, w, h);
  const { platform, saw, flyer } = ENTITY;
  const blade = (d: number) => make(id, kind, c + 0.5 - saw.size / 2, r + 0.5 - saw.size / 2, saw.size, saw.size, d);
  switch (kind) {
    case "walker":
      return standing(ENTITY.walker.w, ENTITY.walker.h);
    case "jumper":
      return standing(ENTITY.jumper.w, ENTITY.jumper.h);
    case "flyer":
      return make(id, kind, c + 0.5 - flyer.w / 2, r + 0.5 - flyer.h / 2, flyer.w, flyer.h);
    case "movingH":
      // ocupa 2 celdas de ancho y va hacia la derecha hasta 6 o hasta chocar
      return make(id, kind, c, r, platform.w, platform.h, free(rows, c + 1, r, 1, 0, platform.range));
    case "movingV":
      return make(id, kind, c, r, platform.w, platform.h, free(rows, c, r, 0, -1, platform.range, platform.w));
    case "sawH":
      return blade(free(rows, c, r, 1, 0, saw.range));
    case "sawV":
      return blade(free(rows, c, r, 0, -1, saw.range));
    case "laser":
      // rayo hacia abajo; d se recalcula en cada paso (los bloques de interruptor lo cortan)
      return make(id, kind, c, r, 1, 1, free(rows, c, r, 0, 1, rows.length));
    default:
      return make(id, kind, c, r, 1, 1);
  }
}

/** saca de las filas las celdas que se mueven (láser y cañones quedan, son sólidos) */
export function createEntities(rows: string[], nextId: number): { rows: string[]; ents: Entity[]; nextId: number } {
  const ents: Entity[] = [];
  const out = rows.map((row, y) =>
    [...row]
      .map((ch, x) => {
        const piece = pieceByChar(ch);
        if (!piece?.entity) return ch;
        ents.push(spawn(rows, piece.entity, nextId++, x, y));
        return piece.solid ? ch : EMPTY;
      })
      .join(""),
  );
  return { rows: out, ents, nextId };
}

/** ida y vuelta de 0 a d con una pausa en cada punta */
function pingPong(t: number, d: number, speed: number, pause: number): number {
  if (d <= 0) return 0;
  const go = d / speed;
  const u = t % (2 * (go + pause));
  if (u < go) return u * speed;
  if (u < go + pause) return d;
  if (u < 2 * go + pause) return d - (u - go - pause) * speed;
  return 0;
}

export const laserOn = (e: Entity): boolean => e.t % ENTITY.laser.period >= ENTITY.laser.period - ENTITY.laser.on;

function shoot(w: World, list: Entity[], x: number, y: number, dir: 1 | -1): void {
  const { size, speed } = ENTITY.shot;
  const s = make(w.nextId++, "shot", x - size / 2, y - size / 2, size, size);
  s.dir = dir;
  s.vx = dir * speed;
  list.push(s);
  w.events.push({ type: "shot" });
}

/** gravedad y apoyo para caminantes y saltarines; true si está apoyado */
function fallOn(w: World, e: Entity, dt: number): boolean {
  e.vy = Math.min(ENTITY.maxFall, e.vy + ENTITY.gravity * dt);
  const next = e.y + e.vy * dt;
  if (e.vy >= 0) {
    const row = Math.floor(next + e.h - EPS);
    if (row >= Math.ceil(e.y + e.h - EPS) && (floor(w.rows, w.switched, e.x + EPS, row) || floor(w.rows, w.switched, e.x + e.w - EPS, row))) {
      e.y = row - e.h;
      e.vy = 0;
      return true;
    }
  } else if (wall(w.rows, w.switched, e.x + e.w / 2, next)) {
    e.vy = 0;
    return false;
  }
  e.y = next;
  return false;
}

const ahead = (w: World, e: Entity) => {
  const front = e.dir > 0 ? e.x + e.w + 0.02 : e.x - 0.02;
  return { front, hit: wall(w.rows, w.switched, front, e.y + EPS) || wall(w.rows, w.switched, front, e.y + e.h - EPS) };
};

const turn = (e: Entity) => {
  e.dir = e.dir > 0 ? -1 : 1;
};

/** jefes: se mueven respecto de su celda (arena plana: BOSS.range + 1 celdas libres a cada lado y 6 de alto) */
function boss(w: World, list: Entity[], e: Entity, dt: number): void {
  e.hurtT = Math.max(0, e.hurtT - dt);
  // cada golpe lo apura un poco
  const k = dt * (1 + 0.2 * (BOSS.hp - e.hp));
  e.t += k;
  const { range } = BOSS;
  const player = w.player.x + w.tuning.width / 2;
  if (e.kind === "drone") {
    // patrulla arriba y cada tanto baja
    const u = e.t % 5;
    const low = u < 3 ? 0 : u < 3.6 ? (u - 3) / 0.6 : u < 4.4 ? 1 : (5 - u) / 0.6;
    e.x = e.hx + Math.sin(e.t * 0.9) * range;
    e.y = e.hy - 4 * (1 - low);
  } else if (e.kind === "golem") {
    // camina, se frena apuntando y embiste
    const u = e.t % 4;
    if (u >= 2.4 && u < 3) e.dir = player < e.x + e.w / 2 ? -1 : 1;
    if (e.x <= e.hx - range) e.dir = 1;
    else if (e.x >= e.hx + range) e.dir = -1;
    e.x += e.dir * (u < 2.4 ? 1.5 : u < 3 ? 0 : 4.5) * k;
  } else if (e.kind === "yeti") {
    // saltos grandes hacia el jugador
    if (e.y >= e.hy && e.vy >= 0) {
      e.vx = 0;
      e.cool += k;
      if (e.cool >= 1.4) {
        e.cool = 0;
        e.vy = -15;
        e.vx = Math.max(-5, Math.min(5, (player - e.x - e.w / 2) / 0.8));
      }
    }
    e.vy += 35 * dt;
    e.x = Math.max(e.hx - range, Math.min(e.hx + range, e.x + e.vx * dt));
    e.y = Math.min(e.hy, e.y + e.vy * dt);
    if (e.y >= e.hy && e.vy > 0) e.vy = 0;
    if (e.vx) e.dir = e.vx > 0 ? 1 : -1;
  } else if (e.kind === "octopus") {
    // ochos en el aire
    e.x = e.hx + Math.sin(e.t * 0.8) * range;
    e.y = e.hy - 2 + Math.sin(e.t * 1.6) * 2;
  } else {
    // máquina central: va y viene, sube y baja, y dispara hacia el jugador
    e.x = e.hx + Math.sin(e.t * 0.6) * (range - 2);
    const ty = e.t % 8 < 4 ? e.hy : e.hy - 2.5;
    e.y += Math.max(-3 * dt, Math.min(3 * dt, ty - e.y));
    e.dir = player < e.x + e.w / 2 ? -1 : 1;
    e.cool += k;
    if (e.cool >= ENTITY.cannon.period) {
      e.cool = 0;
      shoot(w, list, e.dir > 0 ? e.x + e.w : e.x, e.y + e.h - 0.6, e.dir);
    }
  }
}

export function updateEntities(w: World, dt: number): void {
  let list = w.ents[w.zone];
  if (list.some((e) => e.dead)) list = w.ents[w.zone] = list.filter((e) => !e.dead);
  const { rows, switched } = w;
  const zone = w.level.zones[w.zone];
  // los proyectiles que nacen en este paso empiezan a moverse en el siguiente
  for (let i = 0, n = list.length; i < n; i++) {
    const e = list[i];
    e.px = e.x;
    e.py = e.y;
    if (isBoss(e.kind)) {
      boss(w, list, e, dt);
      continue;
    }
    e.t += dt;
    if (e.kind === "walker") {
      const grounded = fallOn(w, e, dt);
      const { front, hit } = ahead(w, e);
      // no se tira de los bordes
      if (hit || (grounded && !floor(rows, switched, front, e.y + e.h + 0.5))) turn(e);
      else e.x += e.dir * ENTITY.walker.speed * dt;
    } else if (e.kind === "jumper") {
      if (fallOn(w, e, dt)) {
        if (e.vx) turn(e);
        e.vx = 0;
        e.cool += dt;
        if (e.cool >= ENTITY.jumper.wait) {
          e.cool = 0;
          e.vy = -ENTITY.jumper.jump;
          e.vx = e.dir * ENTITY.jumper.speed;
        }
      } else if (e.vx && !ahead(w, e).hit) e.x += e.vx * dt;
    } else if (e.kind === "flyer") {
      const { speed, range, wave } = ENTITY.flyer;
      if (ahead(w, e).hit || (e.x - e.hx) * e.dir >= range) turn(e);
      else e.x += e.dir * speed * dt;
      e.y = e.hy + Math.sin(e.t * 2.4) * wave;
    } else if (e.kind === "movingH" || e.kind === "movingV") {
      const off = pingPong(e.t, e.d, ENTITY.platform.speed, ENTITY.platform.pause);
      if (e.kind === "movingH") e.x = e.hx + off;
      else e.y = e.hy - off;
    } else if (e.kind === "sawH" || e.kind === "sawV") {
      const off = pingPong(e.t, e.d, ENTITY.saw.speed, ENTITY.saw.pause);
      if (e.kind === "sawH") e.x = e.hx + off;
      else e.y = e.hy - off;
    } else if (e.kind === "laser") {
      e.d = free(rows, e.hx, e.hy, 0, 1, zone.h);
    } else if (e.kind === "cannonL" || e.kind === "cannonR") {
      if (e.t >= ENTITY.cannon.period) {
        e.t -= ENTITY.cannon.period;
        const dir = e.kind === "cannonL" ? -1 : 1;
        shoot(w, list, e.hx + 0.5 + dir * (0.5 + ENTITY.shot.size / 2), e.hy + 0.5, dir);
      }
    } else if (e.kind === "shot") {
      e.x += e.vx * dt;
      if (e.t > ENTITY.shot.life || wall(rows, switched, e.dir > 0 ? e.x + e.w : e.x, e.y + e.h / 2)) e.dead = true;
    }
    if (e.y > zone.h) e.dead = true;
  }
}
