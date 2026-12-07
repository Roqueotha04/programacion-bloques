/* Física del personaje: caja contra la grilla, primero en X y después en Y. Sin DOM. */
import { BOSS, DASH, FAN, GLIDE, LAVA_TOP, LEVEL, LOW_GRAVITY, POUND, STEP, STOMP, SURFACE, TUNING, WALL } from "./config";
import { createEntities, laserOn, updateEntities } from "./entities";
import { find, findAll, setCell } from "./level";
import { EMPTY, PIECES, PIECE_LIST, blocks, isBoss, pieceByChar } from "./pieces";
import { applyPowers } from "./powers";
import type { Entity, InputState, Level, Player, PowerId, Pos, Surface, Tuning, World, WorldOptions } from "./types";

const EPS = 1e-6;

/* sensaciones que no cambian por personaje */
const SPRINT_ACCEL = 0.5; // parte de accelGround al pasar de caminar a correr
const OVERSPEED_DECEL = 0.4; // parte de decelGround al dejar de correr
const SLIDE_DECEL = 6;
const CRAWL_SPEED = 4; // bajo un techo, para no quedar trabado
const DROP_TIME = 0.15;
const KNOCK_X = 6;
const KNOCK_Y = 10;
const KNOCK_LOCK = 0.18; // sin control justo después del golpe
const RESPAWN_INVULN = 0.8;
const DIE_HOP = 14;
/* parte de dieTime en la que el cuerpo salta; después queda quieto y estalla ahí (como lo dibuja render.ts) */
const DIE_MOVE = 0.4;

const zoneOf = (w: World) => w.level.zones[w.zone];

/* los costados de la zona son pared; arriba y abajo quedan abiertos */
function solid(w: World, x: number, y: number): boolean {
  if (x < 0 || x >= zoneOf(w).w) return true;
  return blocks(pieceByChar(w.rows[y]?.[x] ?? ""), w.switched);
}

/** ¿hay algo sólido en la fila `row` entre los bordes x y x+width? */
function solidRow(w: World, x: number, row: number): boolean {
  for (let c = Math.floor(x + EPS); c <= Math.floor(x + w.tuning.width - EPS); c++) if (solid(w, c, row)) return true;
  return false;
}

function oneWayRow(w: World, x: number, row: number): boolean {
  for (let c = Math.floor(x + EPS); c <= Math.floor(x + w.tuning.width - EPS); c++)
    if (pieceByChar(w.rows[row]?.[c] ?? "")?.oneWay) return true;
  return false;
}

function solidCol(w: World, y: number, height: number, col: number): boolean {
  for (let r = Math.floor(y + EPS); r <= Math.floor(y + height - EPS); r++) if (solid(w, col, r)) return true;
  return false;
}

/** ¿entra una caja de alto h con la esquina en (x, top)? */
function fits(w: World, x: number, top: number, h: number): boolean {
  for (let r = Math.floor(top + EPS); r <= Math.floor(top + h - EPS); r++) if (solidRow(w, x, r)) return false;
  return true;
}

/** pone la caja en una celda de la zona actual: pies abajo; si no entra, hacia abajo; si tampoco, agachado */
function place(w: World, cell: { x: number; y: number }, height: number): { x: number; y: number; h: number } {
  const x = cell.x + 0.5 - w.tuning.width / 2;
  const y = cell.y + 1 - height;
  if (fits(w, x, y, height)) return { x, y, h: height };
  if (fits(w, x, cell.y, height)) return { x, y: cell.y, h: height };
  const h = w.tuning.slideHeight;
  return { x, y: cell.y + 1 - h, h };
}

function setZone(w: World, zone: number): void {
  w.zone = zone;
  w.rows = w.zones[zone];
}

/** también cambia la zona actual */
function spawn(w: World, cell: Pos | null): Player {
  const t = w.tuning;
  const s = cell ?? find(w.level, PIECES.start.ch) ?? { zone: 0, x: 0, y: 0 };
  setZone(w, s.zone);
  const { x, y, h } = place(w, s, t.height);
  const row = Math.round(y + h);
  const grounded = solidRow(w, x, row) || oneWayRow(w, x, row);
  return {
    x, y, px: x, py: y, vx: 0, vy: 0, facing: 1, grounded, coyoteT: grounded ? t.coyote : 0, bufferT: 0, jumping: false,
    h, slideT: h < t.height ? STEP : 0, invulnT: 0, dropT: 0, slideSpent: false, ride: 0, dashT: 0, dashCool: 0, dashReady: true,
    boost: false, airJump: true, lockT: 0, pounding: false, wall: 0, gliding: false,
  };
}

/** estado que se reinicia al empezar y al morir */
function fresh(level: Level) {
  let nextId = 1;
  const built = level.zones.map((z) => {
    const out = createEntities(z.rows, nextId);
    nextId = out.nextId;
    return out;
  });
  const zones = built.map((b) => b.rows);
  return {
    zone: 0, zones, rows: zones[0], ents: built.map((b) => b.ents), nextId, status: "play" as const, dieT: 0, hearts: level.opts.hearts,
    coins: 0, gems: 0, keys: [], portalLock: null, checkpoint: null, time: 0, damage: 0, switched: false, buttonLock: false,
  };
}

export function createWorld(level: Level, options: WorldOptions = {}): World {
  const all = level.zones.map((z) => z.rows.join("")).join("");
  const count = (ch: string) => all.split(ch).length - 1;
  const powers = options.powers ?? [];
  const w: World = {
    level, tuning: applyPowers(options.tuning ?? TUNING, powers), powers, infinite: !!options.infinite,
    player: null as unknown as Player, events: [],
    totalCoins: count(PIECES.coin.ch), totalGems: count(PIECES.gem.ch), ...fresh(level),
  };
  w.player = spawn(w, null);
  return w;
}

/** copia independiente para el solucionador (level, tuning y powers no cambian y se comparten) */
export function cloneWorld(w: World): World {
  const zones = w.zones.map((rows) => rows.slice());
  return {
    ...w, zones, rows: zones[w.zone], player: { ...w.player }, events: [], keys: w.keys.slice(),
    ents: w.ents.map((list) => list.map((e) => ({ ...e }))),
  };
}

/** el jefe del nivel y su zona; null si no hay (o ya se sacó el derrotado) */
export function bossOf(w: World): { entity: Entity; zone: number } | null {
  for (let zone = 0; zone < w.ents.length; zone++) {
    const entity = w.ents[zone].find((e) => isBoss(e.kind));
    if (entity) return { entity, zone };
  }
  return null;
}

/** ¿queda un jefe en pie? (la meta no se abre) */
const bossAlive = (w: World) => w.ents.some((list) => list.some((e) => isBoss(e.kind) && !e.dead));

/** lleva al jugador al comienzo de una zona: bandera, inicio, portal o el borde izquierdo */
export function warp(w: World, zone: number): void {
  const z = w.level.zones[zone];
  if (!z) return;
  const chars = [PIECES.checkpoint.ch, PIECES.start.ch, "1", "2", "3", "4"];
  const here = chars.map((ch) => findAll(w.level, ch).find((c) => c.zone === zone)).find(Boolean);
  const x = here?.x ?? 1;
  let y = here?.y ?? 0;
  // sin ninguna marca: baja desde arriba hasta el primer piso
  if (!here) while (y < z.h - 1 && !blocks(pieceByChar(z.rows[y + 1][x]), false)) y++;
  const cell = { zone, x, y };
  const ch = z.rows[y][x];
  w.status = "play";
  w.checkpoint = cell;
  w.portalLock = pieceByChar(ch)?.touch === "portal" ? ch : null;
  Object.assign(w.player, spawn(w, cell));
  w.events = [{ type: "respawn" }];
}

/* el barrido revisa todas las celdas que cruza el borde de adelante: no se puede atravesar nada */
function moveX(w: World, dx: number): void {
  const p = w.player;
  const { width } = w.tuning;
  if (dx > 0) {
    for (let c = Math.ceil(p.x + width - EPS); c <= Math.floor(p.x + dx + width - EPS); c++)
      if (solidCol(w, p.y, p.h, c)) {
        p.x = c - width;
        p.vx = 0;
        return;
      }
  } else if (dx < 0) {
    for (let c = Math.floor(p.x + EPS) - 1; c >= Math.floor(p.x + dx + EPS); c--)
      if (solidCol(w, p.y, p.h, c)) {
        p.x = c + 1;
        p.vx = 0;
        return;
      }
  }
  p.x += dx;
}

/** al pegar con la punta de la cabeza, corre al personaje para que pase; devuelve la nueva x o null */
function cornerNudge(w: World, row: number): number | null {
  const p = w.player;
  const { width, cornerFix } = w.tuning;
  const right = Math.floor(p.x + EPS) + 1;
  const left = Math.floor(p.x + width - EPS) - width;
  for (const x of [right, left]) {
    if (Math.abs(x - p.x) > cornerFix + EPS || solidRow(w, x, row)) continue;
    // el corrimiento no puede meterlo en una pared
    const col = x > p.x ? Math.floor(x + width - EPS) : Math.floor(x + EPS);
    if (!solidCol(w, p.y, p.h, col)) return x;
  }
  return null;
}

const isPlatform = (e: Entity) => e.kind === "movingH" || e.kind === "movingV";

/** plataforma móvil en la que aterriza al bajar dy (solo desde arriba) */
function landing(w: World, dy: number): Entity | undefined {
  const p = w.player;
  const feet = p.y + p.h;
  if (p.dropT > 0) return;
  return w.ents[w.zone].find(
    (e) => isPlatform(e) && p.x < e.x + e.w - EPS && p.x + w.tuning.width > e.x + EPS && feet <= Math.max(e.y, e.py) + 0.05 && feet + dy >= e.y - EPS,
  );
}

/** la plataforma lleva al que está parado encima */
function carry(w: World): void {
  const p = w.player;
  const e = p.ride ? w.ents[w.zone].find((x) => x.id === p.ride) : undefined;
  if (!e) return;
  moveX(w, e.x - e.px);
  // si arriba hay techo, la plataforma sigue sola
  if (fits(w, p.x, e.y - p.h, p.h)) p.y = e.y - p.h;
}

function moveY(w: World, dy: number): void {
  const p = w.player;
  p.grounded = false;
  p.ride = 0;
  if (dy > 0) {
    const plat = landing(w, dy);
    // solo se miran las filas cuyo borde de arriba está bajo los pies: así la plataforma fina frena solo desde arriba
    for (let r = Math.ceil(p.y + p.h - EPS); r <= Math.floor(p.y + dy + p.h - EPS); r++)
      if (solidRow(w, p.x, r) || (p.dropT <= 0 && oneWayRow(w, p.x, r))) {
        // si la plataforma móvil está antes que el piso, gana ella
        if (plat && plat.y < r - EPS) break;
        p.y = r - p.h;
        p.vy = 0;
        p.grounded = true;
        return;
      }
    if (plat) {
      p.y = plat.y - p.h;
      p.vy = 0;
      p.grounded = true;
      p.ride = plat.id;
      return;
    }
  } else if (dy < 0) {
    for (let r = Math.floor(p.y + EPS) - 1; r >= Math.floor(p.y + dy + EPS); r--)
      if (solidRow(w, p.x, r)) {
        const x = cornerNudge(w, r);
        if (x === null) {
          p.y = r + 1;
          p.vy = 0;
          return;
        }
        p.x = x;
      }
  }
  p.y += dy;
}

function canStand(w: World): boolean {
  const p = w.player;
  const top = p.y + p.h - w.tuning.height;
  for (let r = Math.floor(top + EPS); r <= Math.floor(p.y - EPS); r++) if (solidRow(w, p.x, r)) return false;
  return true;
}

/* al cambiar el alto los pies no se mueven (también en la posición anterior, para interpolar) */
function setHeight(p: Player, h: number): void {
  p.y += p.h - h;
  p.py += p.h - h;
  p.h = h;
}

/** termina el deslizamiento si hay lugar para pararse */
function standUp(w: World): boolean {
  const p = w.player;
  if (p.h < w.tuning.height) {
    if (!canStand(w)) return false;
    setHeight(p, w.tuning.height);
  }
  p.slideT = 0;
  return true;
}

const approach = (v: number, target: number, d: number) => (v < target ? Math.min(v + d, target) : Math.max(v - d, target));

const gravity = (t: Tuning) => (2 * t.jumpHeight) / (t.timeToApex * t.timeToApex);
const launch = (t: Tuning, height: number) => -Math.sqrt(2 * gravity(t) * height);
/* gravedad y salto según la zona */
const low = (w: World) => !!zoneOf(w).lowGravity;
const fallGravity = (w: World) => gravity(w.tuning) * (low(w) ? LOW_GRAVITY.gravity : 1);
const leap = (w: World, height: number) => launch(w.tuning, height) * (low(w) ? LOW_GRAVITY.jump : 1);

/** piso especial bajo los pies: manda la celda del centro; si ahí no hay nada, cualquiera que toque */
function surfaceUnder(w: World): Surface | undefined {
  const p = w.player;
  if (!p.grounded) return;
  const row = Math.round(p.y + p.h);
  const at = (x: number) => pieceByChar(w.rows[row]?.[Math.floor(x)] ?? "");
  for (const x of [p.x + w.tuning.width / 2, p.x + EPS, p.x + w.tuning.width - EPS]) {
    const piece = at(x);
    if (blocks(piece, w.switched)) return piece!.surface;
  }
}

const beltSpeed = (s: Surface | undefined) => (s === "left" ? -SURFACE.belt : s === "right" ? SURFACE.belt : 0);

function run(w: World, input: InputState, dir: number, dt: number, surface: Surface | undefined): void {
  const { tuning: t, player: p } = w;
  if (p.invulnT > t.invulnTime - KNOCK_LOCK || p.lockT > 0) return;
  const ice = surface === "ice" ? SURFACE.ice : null;
  if (p.slideT > 0 && p.grounded) {
    if (!canStand(w)) {
      // bajo un techo: sigue gateando y puede darse vuelta
      if (dir) p.facing = dir > 0 ? 1 : -1;
      p.vx = p.facing * Math.max(CRAWL_SPEED, p.vx * p.facing);
    } else p.vx = approach(p.vx, 0, SLIDE_DECEL * (ice ? ice.decel : 1) * dt);
    return;
  }
  if (dir) p.facing = dir > 0 ? 1 : -1;
  const slow = surface === "mud" ? SURFACE.mud.speed : 1;
  const target = dir * (input.run ? t.sprintSpeed : t.walkSpeed) * slow;
  const speed = p.vx * dir; // velocidad hacia donde se aprieta
  let accel: number;
  // saliendo de un dash con salto no se pierde el envión mientras apunte para ese lado
  if (p.boost && !p.grounded && dir && speed >= Math.abs(target)) return;
  if (!dir) accel = p.grounded ? t.decelGround * (ice ? ice.decel : 1) : t.decelAir;
  else if (!p.grounded) {
    if (input.run && speed >= Math.abs(target)) return; // en el aire no se pierde el envión
    accel = speed > Math.abs(target) ? t.decelAir : t.accelAir;
  } else if (speed < 0) accel = t.turnAccel * (ice ? ice.turn : 1);
  else if (speed > Math.abs(target)) accel = t.decelGround * (surface === "mud" ? 1 : OVERSPEED_DECEL) * (ice ? ice.decel : 1);
  else accel = t.accelGround * (speed >= t.walkSpeed - EPS ? SPRINT_ACCEL : 1) * (ice ? ice.accel : 1);
  p.vx = approach(p.vx, target, accel * dt);
}

/** ¿hay un ventilador soplando sobre la caja? */
function updraft(w: World): boolean {
  const p = w.player;
  const bottom = Math.floor(p.y + p.h - EPS);
  for (let c = Math.floor(p.x + EPS); c <= Math.floor(p.x + w.tuning.width - EPS); c++)
    for (let r = bottom; r <= bottom + FAN.height; r++) {
      const piece = pieceByChar(w.rows[r]?.[c] ?? "");
      if (piece?.fan) return true;
      if (blocks(piece, w.switched)) break;
    }
  return false;
}

function die(w: World): void {
  const p = w.player;
  w.status = "dying";
  w.dieT = 0;
  p.vx = 0;
  p.vy = -DIE_HOP;
  p.y = Math.min(p.y, zoneOf(w).h);
  p.grounded = false;
  p.slideT = p.invulnT = 0;
  stopMoves(p);
  w.events.push({ type: "die" });
}

/** corta dash, golpe y demás */
function stopMoves(p: Player): void {
  p.dashT = p.lockT = 0;
  p.pounding = p.boost = p.gliding = false;
  p.wall = 0;
}

/** resta un corazón (con vidas infinitas no); true si murió */
function damage(w: World): boolean {
  w.damage++;
  if (!w.infinite) w.hearts--;
  if (w.hearts > 0) return false;
  die(w);
  return true;
}

/** golpe: un corazón menos y retroceso desde fromX (centro de lo que pegó) */
function hurt(w: World, fromX: number): void {
  const { tuning: t, player: p } = w;
  if (p.invulnT > 0) return;
  w.events.push({ type: "hurt" });
  if (damage(w)) return;
  standUp(w);
  stopMoves(p);
  p.vx = p.x + t.width / 2 < fromX ? -KNOCK_X : KNOCK_X;
  p.vy = -KNOCK_Y;
  p.jumping = p.grounded = false;
  p.coyoteT = p.bufferT = 0;
  p.ride = 0;
  p.invulnT = t.invulnTime;
}

/** pozo o lava: un corazón menos y vuelve a la bandera (o al inicio) */
function lose(w: World, type: "fall" | "lava"): void {
  w.events.push({ type });
  if (damage(w)) return;
  w.portalLock = null;
  // sin proyectiles en vuelo, y el jefe vuelve a su lugar (los golpes quedan)
  w.ents = w.ents.map((list) => list.filter((e) => e.kind !== "shot"));
  for (const list of w.ents)
    for (const e of list) if (isBoss(e.kind)) Object.assign(e, { x: e.hx, y: e.hy, px: e.hx, py: e.hy, vx: 0, vy: 0, t: 0, cool: 0 });
  Object.assign(w.player, spawn(w, w.checkpoint), { invulnT: RESPAWN_INVULN });
  w.events.push({ type: "respawn" });
}

/* animación de muerte (sin choques) y reinicio en el mismo objeto */
function dying(w: World, dt: number): void {
  const { tuning: t, player: p } = w;
  w.dieT += dt;
  if (w.dieT < t.dieTime * DIE_MOVE) {
    p.vy = Math.min(t.maxFall, p.vy + gravity(t) * dt);
    p.y += p.vy * dt;
  }
  if (w.dieT < t.dieTime - EPS) return;
  Object.assign(w, fresh(w.level));
  Object.assign(p, spawn(w, null));
  w.events.push({ type: "respawn" });
}

/** junta la llave y abre las puertas de su color en todas las zonas */
function takeKey(w: World, color: NonNullable<World["keys"][number]>): void {
  w.events.push({ type: "key" });
  if (w.keys.includes(color)) return;
  w.keys = [...w.keys, color];
  const door = PIECE_LIST.find((p) => p.door === color)!.ch;
  let opened = false;
  for (const rows of w.zones)
    rows.forEach((row, y) => {
      if (!row.includes(door)) return;
      rows[y] = row.split(door).join(EMPTY);
      opened = true;
    });
  if (opened) w.events.push({ type: "door" });
}

/** lleva al jugador a la pareja del portal, sin perder velocidad; sin pareja no hace nada */
function teleport(w: World, ch: string, from: Pos): void {
  const p = w.player;
  const other = findAll(w.level, ch).find((c) => c.zone !== from.zone || c.x !== from.x || c.y !== from.y);
  if (!other) return;
  setZone(w, other.zone);
  const { x, y, h } = place(w, other, p.h);
  if (h < p.h) p.slideT = Math.max(p.slideT, STEP);
  Object.assign(p, { x, y, px: x, py: y, h, grounded: false, coyoteT: 0, ride: 0 });
  w.portalLock = ch;
  w.events.push({ type: "portal" });
}

/** lo que se toca: cosas para juntar, bandera, meta, portales, resorte, pinchos y lava */
function touch(w: World): void {
  const { tuning: t, player: p } = w;
  const bottom = p.y + p.h;
  const zone = zoneOf(w);
  let spring = false;
  let spike: number | null = null;
  let lava = false;
  let portal: { ch: string; at: Pos } | null = null;
  let locked = false;
  let flag: Pos | null = null;
  let onFlag = false;
  let button = false;
  for (let r = Math.floor(p.y + EPS); r <= Math.floor(bottom - EPS); r++)
    for (let c = Math.floor(p.x + EPS); c <= Math.floor(p.x + t.width - EPS); c++) {
      const ch = w.rows[r]?.[c] ?? "";
      const piece = pieceByChar(ch);
      const kind = piece?.touch;
      if (!kind) continue;
      if (kind === "coin" || kind === "gem" || kind === "life" || kind === "key") {
        setCell({ w: zone.w, h: zone.h, rows: w.rows }, c, r, EMPTY);
        if (kind === "key") takeKey(w, piece.key!);
        else {
          if (kind === "coin") w.coins++;
          else if (kind === "gem") w.gems++;
          else w.hearts = Math.min(LEVEL.maxHearts, w.hearts + 1);
          w.events.push({ type: kind });
        }
      } else if (kind === "checkpoint") {
        if (w.checkpoint?.zone === w.zone && w.checkpoint.x === c && w.checkpoint.y === r) onFlag = true;
        else flag = { zone: w.zone, x: c, y: r };
      } else if (kind === "goal") {
        if (bossAlive(w)) continue;
        if (w.status !== "won") w.events.push({ type: "goal" });
        w.status = "won";
      } else if (kind === "portal") {
        if (w.portalLock === ch) locked = true;
        else portal = { ch, at: { zone: w.zone, x: c, y: r } };
      } else if (kind === "lava") {
        if (bottom > r + LAVA_TOP + EPS) lava = true;
      } else if (bottom > r + 0.5 + EPS) {
        // resorte, botón y pinchos ocupan la mitad de abajo de la celda
        if (kind === "spring") spring = true;
        else if (kind === "switch") button = true;
        else spike = c;
      }
    }
  // dos banderas pegadas no se pelean: mientras toque la actual, no cambia
  if (flag && !onFlag) {
    w.checkpoint = flag;
    w.events.push({ type: "checkpoint" });
  }
  // el botón actúa una vez por pisada
  if (button && !w.buttonLock) {
    w.switched = !w.switched;
    w.events.push({ type: "button" });
  }
  w.buttonLock = button;
  // el portal de llegada vuelve a funcionar recién al salir de él
  if (!locked) w.portalLock = null;
  if (w.status === "won") return;
  if (lava) return lose(w, "lava");
  if (spring && p.vy >= 0) {
    standUp(w);
    stopMoves(p);
    refill(p);
    p.vy = leap(w, t.springHeight);
    p.jumping = p.grounded = false; // soltar el salto no lo corta
    p.coyoteT = 0;
    w.events.push({ type: "spring" });
  }
  if (spike !== null) hurt(w, spike + 0.5);
  if (w.status !== "play") return;
  if (portal) teleport(w, portal.ch, portal.at);
}

/** recupera el salto en el aire y el dash */
function refill(p: Player): void {
  p.airJump = true;
  p.dashReady = true;
}

function bounce(w: World, input: InputState): void {
  const p = w.player;
  stopMoves(p);
  refill(p);
  p.vy = leap(w, input.jump ? STOMP.high : STOMP.bounce);
  p.jumping = p.grounded = false;
  p.coyoteT = 0;
  p.ride = 0;
}

/** choques con lo que se mueve: pisar, derrotar deslizándose o con dash o golpe, o recibir daño */
function collide(w: World, input: InputState, feetBefore: number): void {
  const { tuning: t, player: p } = w;
  for (const e of w.ents[w.zone]) {
    if (w.status !== "play") return;
    if (e.dead || isPlatform(e) || e.kind === "cannonL" || e.kind === "cannonR") continue;
    if (e.kind === "laser") {
      const x = e.hx + 0.35;
      if (laserOn(e) && p.x < x + 0.3 && p.x + t.width > x && p.y < e.hy + 1 + e.d && p.y + p.h > e.hy + 1) hurt(w, e.hx + 0.5);
      continue;
    }
    // las sierras perdonan un poquito
    const pad = e.kind === "sawH" || e.kind === "sawV" ? 0.12 : 0;
    if (p.x >= e.x + e.w - pad || p.x + t.width <= e.x + pad || p.y >= e.y + e.h - pad || p.y + p.h <= e.y + pad) continue;
    const cx = e.x + e.w / 2;
    if (pad) {
      hurt(w, cx);
      continue;
    }
    // viene desde arriba: los pies bajan hacia la mitad de arriba de la entidad
    const above = feetBefore <= e.py + e.h * 0.5 && p.y + p.h - feetBefore >= e.y - e.py - EPS;
    const stomp = above && (p.vy > 0 || p.pounding);
    const at = { x: cx, y: e.y + e.h / 2 };
    if (isBoss(e.kind)) {
      // recién golpeado no daña; pisarlo solo rebota
      if (e.hurtT > 0) {
        if (stomp) bounce(w, input);
        continue;
      }
      if (!stomp) {
        hurt(w, cx);
        continue;
      }
      e.hp--;
      e.hurtT = BOSS.invuln;
      e.dead = e.hp <= 0;
      w.events.push({ type: e.dead ? "bossDown" : "bossHit", ...at, kind: e.kind });
      bounce(w, input);
    } else if (stomp || p.slideT > 0 || p.dashT > 0 || p.pounding) {
      e.dead = true;
      w.events.push({ type: "stomp", ...at, kind: e.kind });
      // el golpe hacia abajo sigue de largo
      if (stomp && !p.pounding) bounce(w, input);
    } else hurt(w, cx);
  }
}

export function step(w: World, input: InputState, dt: number): void {
  const { tuning: t, player: p } = w;
  w.events = [];
  p.px = p.x;
  p.py = p.y;
  const pressed = input.jumpPressed;
  const dashPressed = input.dashPressed;
  input.dashPressed = false;
  if (w.status !== "play") {
    input.jumpPressed = false;
    if (w.status === "dying") dying(w, dt);
    return;
  }
  w.time += dt;
  updateEntities(w, dt);
  carry(w);
  const can = (id: PowerId) => w.powers.includes(id);
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const wasGrounded = p.grounded;
  const feetBefore = p.y + p.h;
  const surface = surfaceUnder(w);
  const belt = beltSpeed(surface);
  p.invulnT = Math.max(0, p.invulnT - dt);
  p.dropT = Math.max(0, p.dropT - dt);
  p.dashCool = Math.max(0, p.dashCool - dt);
  p.lockT = Math.max(0, p.lockT - dt);
  if (!input.down) p.slideSpent = false;
  if (p.grounded) refill(p);
  /* pared al costado, en el aire */
  const touching = (x: number) => solidCol(w, p.y, p.h, Math.floor(x));
  const side = !can("wallJump") || p.grounded ? 0 : touching(p.x + t.width + 0.05) ? 1 : touching(p.x - 0.05) ? -1 : 0;

  // salto: coyote (recién salió del borde) y buffer (apretó justo antes de caer)
  if (!p.grounded) p.coyoteT = Math.max(0, p.coyoteT - dt);
  if (input.jumpPressed) {
    p.bufferT = t.buffer;
    input.jumpPressed = false;
  } else p.bufferT = Math.max(0, p.bufferT - dt);
  if (p.bufferT > 0 && p.coyoteT > 0) {
    const row = Math.round(p.y + p.h);
    if (input.down && p.grounded && !solidRow(w, p.x, row) && (p.ride || oneWayRow(w, p.x, row))) {
      // abajo + salto: atraviesa la plataforma fina
      standUp(w);
      p.dropT = DROP_TIME;
      p.grounded = false;
      p.ride = 0;
      p.coyoteT = p.bufferT = 0;
      p.slideSpent = true;
    } else if (standUp(w)) {
      // más alto cuanto más rápido va
      const k = Math.min(1, Math.max(0, (Math.abs(p.vx) - t.walkSpeed) / (t.sprintSpeed - t.walkSpeed)));
      const height = t.jumpHeight + (t.sprintJumpHeight - t.jumpHeight) * k;
      p.vy = leap(w, height * (surface === "mud" ? SURFACE.mud.jump : 1));
      p.vx += belt; // el salto se lleva el envión de la cinta
      if (p.dashT > 0) {
        p.dashT = 0;
        p.boost = true;
      }
      p.jumping = true;
      p.grounded = false;
      p.ride = 0;
      p.coyoteT = p.bufferT = 0;
      w.events.push({ type: "jump" });
    }
  } else if (pressed && !p.grounded && !p.pounding) {
    // poderes que se usan en el aire
    if (input.down && can("pound")) {
      stopMoves(p);
      p.pounding = true;
      p.jumping = false;
      p.bufferT = 0;
    } else if (side && standUp(w)) {
      stopMoves(p);
      refill(p);
      p.vx = -side * WALL.push;
      p.vy = leap(w, t.jumpHeight);
      p.facing = side > 0 ? -1 : 1;
      p.lockT = WALL.lock;
      p.jumping = true;
      p.bufferT = 0;
      w.events.push({ type: "wallJump" });
    } else if (can("doubleJump") && p.airJump && standUp(w)) {
      p.airJump = false;
      p.dashT = 0;
      p.vy = leap(w, t.jumpHeight);
      p.jumping = true;
      p.bufferT = 0;
      w.events.push({ type: "doubleJump" });
    }
  }

  if (dashPressed && can("dash") && p.dashReady && p.dashCool <= 0 && !p.pounding) {
    if (dir) p.facing = dir > 0 ? 1 : -1;
    p.dashT = DASH.time;
    p.dashCool = DASH.cooldown;
    p.dashReady = false;
    p.jumping = p.boost = false;
    w.events.push({ type: "dash" });
  }

  // deslizarse: abajo mientras corre
  if (input.down && p.grounded && p.slideT <= 0 && !p.slideSpent && Math.abs(p.vx) > t.walkSpeed + EPS) {
    p.slideSpent = true;
    p.slideT = t.slideTime;
    p.facing = p.vx > 0 ? 1 : -1;
    setHeight(p, t.slideHeight);
    w.events.push({ type: "slide" });
  }

  let dy: number;
  let vy = 0;
  let dashed = false;
  p.gliding = false;
  p.wall = 0;
  if (p.dashT > 0) {
    // recto y sin gravedad (un empujoncito hacia abajo para seguir apoyado en el piso)
    p.dashT = Math.max(0, p.dashT - dt);
    p.vx = p.facing * DASH.speed;
    p.vy = 0;
    dy = wasGrounded ? 0.01 : 0;
    dashed = p.dashT <= 0;
  } else if (p.pounding) {
    p.vx = 0;
    p.vy = vy = POUND.speed;
    dy = vy * dt;
  } else {
    run(w, input, dir, dt, surface);

    // gravedad
    let mult = p.vy > 0 ? t.fallMult : 1;
    if (p.jumping) {
      if (input.jump && Math.abs(p.vy) < t.apexSpeed) mult = t.apexMult;
      else if (!input.jump && p.vy < 0) mult = t.cutMult;
    }
    const wind = updraft(w);
    if (wind) p.jumping = false;
    const maxFall = t.maxFall * (low(w) ? LOW_GRAVITY.maxFall : 1);
    vy = wind ? approach(p.vy, -FAN.speed, FAN.accel * dt) : Math.min(maxFall, p.vy + fallGravity(w) * mult * dt);
    if (side && side === dir && vy > WALL.slide) {
      vy = WALL.slide;
      p.wall = side;
    }
    if (can("glide") && input.jump && !wasGrounded && vy > GLIDE.fall) {
      vy = GLIDE.fall;
      p.gliding = true;
    }
    dy = ((p.vy + vy) / 2) * dt;
    p.vy = vy;
  }

  moveX(w, (p.vx + (p.jumping || !p.grounded ? 0 : belt)) * dt);
  moveY(w, dy);
  // terminado el dash no queda más rápido que corriendo
  if (dashed) p.vx = Math.sign(p.vx) * Math.min(Math.abs(p.vx), t.sprintSpeed);
  if (p.grounded) {
    if (p.pounding) {
      p.pounding = false;
      w.events.push({ type: "pound" });
    }
    if (!wasGrounded) w.events.push({ type: "land", speed: vy });
    p.jumping = p.boost = false;
    p.coyoteT = t.coyote;
  }

  // fin del deslizamiento: por tiempo, o al salirse del piso; sin lugar para pararse sigue agachado
  if (p.h < t.height) {
    p.slideT = Math.max(0, p.slideT - dt);
    if ((p.slideT <= 0 || !p.grounded) && !standUp(w)) p.slideT = Math.max(p.slideT, dt);
  }

  if (p.y > zoneOf(w).h) return lose(w, "fall");

  collide(w, input, feetBefore);
  if (w.status === "play") touch(w);
}
