/* Dibujo del juego y del editor. Todo se calcula en px del dispositivo, sin crear objetos por cuadro */
import { BG_H, BG_W, type Art } from "./art";
import { HERO_H, HERO_W, heroFrame, heroGhost, heroGlider, heroPalette, type HeroFrame } from "./heroes";
import { BOSS, FAN } from "./config";
import { drawEntity } from "./entityArt";
import { PIECES, blocks, isBoss, pieceByChar } from "./pieces";
import type { Entity, EntityKind, Env, Look, PieceId, Renderer, Scene, View, World } from "./types";

/** alto del cuadro del personaje en celdas (deslizándose ocupa 1) */
const HERO_CELLS = 1.6;
const TAU = Math.PI * 2;
const WALK: HeroFrame[] = ["walk1", "walk2", "walk3", "walk4"];
const RUN: HeroFrame[] = ["run1", "run2", "run3", "run4", "run5", "run6"];
/** celdas recorridas por cuadro */
const WALK_STRIDE = 0.4;
const RUN_STRIDE = 0.5;
/** velocidad desde la que darse vuelta es una frenada */
const SKID_SPEED = 3;
const ARRIVE_TIME = 0.45;
const DUST = 32;
const DUST_LIFE = 0.35;
const BITS = 28;
/** chispas y ondas de golpes, saltos y derrotas */
const SPARKS = 220;
const RINGS = 12;
const GHOSTS = 6;
const GHOST_EVERY = 0.025;
const GHOST_LIFE = 0.22;
const SNOW = 90;
/** entidades que se vigilan para el estallido */
const WATCH = 256;

const BOOM = ["#ffffff", "#ffe680", "#ff9a2e", "#ff4d6d", "#4dfff0"];
/** color del estallido de lo que se derrota */
const PUFF: Partial<Record<EntityKind, string>> = { walker: "#ff7a45", flyer: "#b06bff", jumper: "#5be07a", shot: "#ffb02e" };

const isSolid = (ch: string) => !!pieceByChar(ch)?.solid;

/** cuadros por segundo de las piezas animadas */
const FPS: Partial<Record<PieceId, number>> = {
  conveyorL: 12, conveyorR: 12, fan: 16, lava: 8, antenna: 1.5,
  portalCyan: 12, portalOrange: 12, portalGreen: 12, portalViolet: 12,
};

export function createRenderer(canvas: HTMLCanvasElement, art: Art): Renderer {
  const ctx = canvas.getContext("2d")!;
  const view: View = { w: 0, h: 0 };
  let dpr = 1;
  let sky: CanvasGradient | null = null;
  let skyEnv: Env | null = null;
  let time = 0;

  /* animación del personaje (solo visual) */
  let lastWorld: World | null = null;
  let wasGrounded = true;
  let lastVy = 0;
  let lastX = 0;
  let lastFeet = 0;
  let walked = 0;
  let dx = 0; // deformación (escala - 1) y su velocidad
  let dy = 0;
  let vdx = 0;
  let vdy = 0;
  let springX = -1;
  let springY = -1;
  let springT = 0;
  /* llegada por un portal */
  let lastLock: string | null = null;
  let arriveT = 0;
  let arriveColor = "";

  /* polvo: x, y, vx, vy, vida (en celdas y segundos) */
  const dust = new Float32Array(DUST * 5);
  let dustNext = 0;
  let dustT = 0;

  /* chispas: x, y, vx, vy, vida, duración, tamaño, gravedad (celdas) */
  const spark = new Float32Array(SPARKS * 8);
  const sparkColor: string[] = Array<string>(SPARKS).fill("#ffffff");
  let sparkNext = 0;
  /* ondas: x, y, radio x, radio y, vida, duración */
  const ring = new Float32Array(RINGS * 6);
  const ringColor: string[] = Array<string>(RINGS).fill("#ffffff");
  let ringNext = 0;
  /* estelas del dash: x, pies, mirada, vida */
  const ghost = new Float32Array(GHOSTS * 4);
  let ghostNext = 0;
  let ghostT = 0;
  let wasAirJump = false;
  let wasPounding = false;
  let wallT = 0;
  /* entidades vistas en el cuadro anterior: si quedaron muertas, estallan */
  const watched: (Entity | null)[] = Array<Entity | null>(WATCH).fill(null);
  let watchedN = 0;
  let watchedWorld: World | null = null;
  let watchedZone = -1;
  /* jefe derrotado: sigue explotando un rato */
  let boomT = 0;
  let boomNext = 0;
  let boomX = 0;
  let boomY = 0;
  let boomW = 0;
  let flashT = 0;

  let bitColors: string[] = [];
  let bitLook: Look | null = null;

  function resize(): View {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    const w = Math.max(1, Math.round(cw * ratio));
    const h = Math.max(1, Math.round(ch * ratio));
    if (canvas.width !== w || canvas.height !== h || dpr !== ratio) {
      canvas.width = w;
      canvas.height = h;
      dpr = ratio;
      sky = null;
    }
    view.w = cw;
    view.h = ch;
    return view;
  }

  function background(scene: Scene, s: number) {
    const W = canvas.width;
    const H = canvas.height;
    const zone = scene.level.zones[scene.zone];
    const back = art.backdrops[zone.env];
    if (!sky || skyEnv !== zone.env) {
      skyEnv = zone.env;
      sky = ctx.createLinearGradient(0, 0, 0, H);
      for (let i = 0; i < 3; i++) sky.addColorStop(i * 0.5, back.sky[i]);
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    const k = Math.max(H / BG_H, 1);
    const tw = Math.round(BG_W * k);
    const th = Math.round(BG_H * k);
    const px = scene.cam.x * s;
    const lift = Math.max(0, (zone.h - scene.cam.y) * s - H / 2); // cuánto subió la vista
    for (let i = 0; i < back.layers.length; i++) {
      const layer = back.layers[i];
      const top = H - th + Math.round(Math.min(H * 0.18, lift * layer.depth * 0.4));
      const off = Math.round(px * layer.depth) % tw;
      for (let x = -off - (off < 0 ? 0 : tw); x < W; x += tw) ctx.drawImage(layer.img, x, top, tw, th);
      if (layer.base && top + th < H) {
        ctx.fillStyle = layer.base;
        ctx.fillRect(0, top + th, W, H - top - th);
      }
      if (layer.ceil && top > 0) {
        ctx.fillStyle = layer.ceil;
        ctx.fillRect(0, 0, W, top);
      }
      // la aurora va entre el cielo lejano y lo demás
      if (back.fx === "snow" && i === 0) curtains(back.props!, W, tw, k, px);
      else if (back.fx === "ultra" && i === 0) beams(W, H, px);
      else if (back.fx === "ultra" && i === 1) {
        holograms(back.props!, W, H, k, px);
        floorGrid(W, H, k, px);
      }
    }
  }

  /** aurora: dos cortinas que ondulan a distinto ritmo */
  function curtains(props: HTMLCanvasElement[], W: number, tw: number, k: number, px: number) {
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < props.length; i++) {
      const off = (((px * 0.03 + time * (i ? -9 : 6) * k) % tw) + tw) % tw;
      ctx.globalAlpha = 0.3 + Math.sin(time * 0.7 + i * 2.4) * 0.12;
      const y = Math.round(Math.sin(time * 0.45 + i) * 6 * k);
      for (let x = -Math.round(off); x < W; x += tw) ctx.drawImage(props[i], x, y, tw, Math.round(props[i].height * k));
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  /** columnas de energía que se encienden desde el horizonte, y naves que cruzan */
  function beams(W: number, H: number, px: number) {
    const span = W * 1.3;
    const u = Math.max(1, Math.round(H / 270));
    for (let i = 0; i < 4; i++) {
      const x = Math.round(((((i * span) / 4 + 90 * u - px * 0.07) % span) + span) % span - W * 0.15);
      const pulse = Math.max(0, Math.sin(time * 1.3 + i * 1.9));
      ctx.fillStyle = i % 2 ? "#ff4dd8" : "#4dfff0";
      ctx.globalAlpha = 0.05 + pulse * 0.12;
      ctx.fillRect(x - u * 7, 0, u * 14, Math.round(H * 0.8));
      ctx.globalAlpha = 0.18 + pulse * 0.45;
      ctx.fillRect(x - u, 0, u * 2, Math.round(H * 0.8));
      // pulso que sube
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.8 * pulse;
      ctx.fillRect(x - u * 2, Math.round(H * 0.8 * (1 - ((time * 0.6 + i * 0.31) % 1))), u * 4, u * 14);
    }
    for (let i = 0; i < 7; i++) {
      const dir = i % 2 ? 1 : -1;
      const t = (time * (0.05 + (i % 3) * 0.03) + i * 0.143) % 1;
      const x = Math.round((dir > 0 ? t : 1 - t) * (W + 200 * u) - 100 * u);
      const y = Math.round(H * (0.06 + ((i * 0.37) % 0.5)));
      ctx.fillStyle = i % 3 ? "#4dfff0" : "#ffd23f";
      ctx.globalAlpha = 0.35;
      ctx.fillRect(dir > 0 ? x - u * 22 : x, y, u * 22, u);
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.9;
      ctx.fillRect(x - u, y, u * 3, u * 2);
    }
    ctx.globalAlpha = 1;
  }

  function holograms(props: HTMLCanvasElement[], W: number, H: number, k: number, px: number) {
    const span = W + 400 * k;
    for (let i = 0; i < 2; i++) {
      const x = Math.round(((((i * span) / 2 + 200 * k - px * 0.22) % span) + span) % span - 100 * k);
      if (x > W) continue;
      const size = k * (i ? 0.8 : 1.1);
      ctx.globalAlpha = 0.68 + Math.sin(time * 9 + i * 3) * 0.08;
      ctx.drawImage(props[(Math.floor(time * 7) + i * 3) % props.length], x, Math.round(H * (i ? 0.14 : 0.26) + Math.sin(time + i * 2) * 4 * k), Math.round(48 * size), Math.round(64 * size));
    }
    ctx.globalAlpha = 1;
  }

  /** piso de grilla en perspectiva que avanza hacia la vista */
  function floorGrid(W: number, H: number, k: number, px: number) {
    const top = Math.round(H * 0.7);
    const deep = H - top;
    const u = Math.max(1, Math.round(k * 0.7));
    ctx.fillStyle = "#12042e";
    ctx.globalAlpha = 0.8;
    ctx.fillRect(0, top, W, deep);
    ctx.fillStyle = "#ff4dd8";
    ctx.globalAlpha = 0.85;
    ctx.fillRect(0, top, W, u);
    for (let i = 0; i < 9; i++) {
      const t = (i + ((time * 0.7) % 1)) / 9;
      ctx.globalAlpha = 0.15 + t * 0.55;
      ctx.fillRect(0, top + Math.round(t * t * deep), W, u);
    }
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = "#8a4cff";
    ctx.lineWidth = u;
    ctx.beginPath();
    const gap = W / 14;
    const off = (((px * 0.28) % gap) + gap) % gap;
    for (let i = -8; i <= 22; i++) {
      const x = i * gap - off;
      ctx.moveTo(W / 2 + (x - W / 2) * 0.25, top);
      ctx.lineTo(W / 2 + (x - W / 2) * 1.8, H);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  /** nieve que cae; sin estado: sale del reloj */
  function snow(scene: Scene, s: number) {
    const W = canvas.width;
    const H = canvas.height;
    const u = Math.max(1, Math.round(s / 24));
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < SNOW; i++) {
      const near = i % 3;
      const x = i * 137.51 * u + Math.sin(time * 1.3 + i) * 8 * u + time * 12 * u - scene.cam.x * s * (0.4 + near * 0.3);
      const y = i * 71.3 * u + time * (22 + near * 16) * u - scene.cam.y * s * (0.4 + near * 0.3);
      ctx.globalAlpha = 0.3 + near * 0.2;
      const size = near === 2 ? u * 2 : u;
      ctx.fillRect(Math.round(((x % W) + W) % W), Math.round(((y % H) + H) % H), size, size);
    }
    ctx.globalAlpha = 1;
  }

  /** x = centro, y = piso, en px del dispositivo */
  function hero(look: Look, frame: HeroFrame, x: number, y: number, s: number, facing: number, sx: number, sy: number, rot: number) {
    const h = Math.round(s * HERO_CELLS);
    const w = Math.round((h * HERO_W) / HERO_H);
    ctx.save();
    ctx.translate(x, y);
    if (rot) {
      // gira sobre su centro
      ctx.translate(0, -h / 2);
      ctx.rotate(rot);
      ctx.translate(0, h / 2);
    }
    ctx.scale(facing * sx, sy);
    ctx.drawImage(heroFrame(look.hero, frame, look), -Math.round(w / 2), -h, w, h);
    ctx.restore();
  }

  function puff(x: number, y: number, vx: number, vy: number) {
    const i = dustNext * 5;
    dustNext = (dustNext + 1) % DUST;
    dust[i] = x;
    dust[i + 1] = y;
    dust[i + 2] = vx;
    dust[i + 3] = vy;
    dust[i + 4] = DUST_LIFE;
  }

  function drawDust(s: number, ox: number, oy: number, dt: number) {
    ctx.fillStyle = "#cfe6ff";
    for (let i = 0; i < DUST * 5; i += 5) {
      if (dust[i + 4] <= 0) continue;
      dust[i + 4] -= dt;
      dust[i] += dust[i + 2] * dt;
      dust[i + 1] += dust[i + 3] * dt;
      const life = Math.max(0, dust[i + 4] / DUST_LIFE);
      const size = Math.max(1, Math.round(s * (0.05 + life * 0.09)));
      ctx.globalAlpha = life * 0.8;
      ctx.fillRect(ox + Math.round(dust[i] * s) - (size >> 1), oy + Math.round(dust[i + 1] * s) - size, size, size);
    }
    ctx.globalAlpha = 1;
  }

  function emit(x: number, y: number, vx: number, vy: number, life: number, size: number, gravity: number, color: string) {
    const i = sparkNext * 8;
    sparkColor[sparkNext] = color;
    sparkNext = (sparkNext + 1) % SPARKS;
    spark[i] = x;
    spark[i + 1] = y;
    spark[i + 2] = vx;
    spark[i + 3] = vy;
    spark[i + 4] = spark[i + 5] = life;
    spark[i + 6] = size;
    spark[i + 7] = gravity;
  }

  function wave(x: number, y: number, rx: number, ry: number, life: number, color: string) {
    const i = ringNext * 6;
    ringColor[ringNext] = color;
    ringNext = (ringNext + 1) % RINGS;
    ring[i] = x;
    ring[i + 1] = y;
    ring[i + 2] = rx;
    ring[i + 3] = ry;
    ring[i + 4] = ring[i + 5] = life;
  }

  function explode(x: number, y: number, n: number, speed: number, color: string) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + (i % 3) * 0.4;
      const v = speed * (0.4 + (i % 5) * 0.18);
      emit(x, y, Math.cos(a) * v, Math.sin(a) * v - speed * 0.3, 0.35 + (i % 4) * 0.08, i % 3 ? 0.14 : 0.22, 9, i % 4 ? color : "#ffffff");
    }
  }

  /** chispas y ondas, en celdas */
  function effects(s: number, ox: number, oy: number, dt: number) {
    for (let n = 0; n < SPARKS; n++) {
      const i = n * 8;
      if (spark[i + 4] <= 0) continue;
      spark[i + 4] -= dt;
      spark[i + 3] += spark[i + 7] * dt;
      spark[i] += spark[i + 2] * dt;
      spark[i + 1] += spark[i + 3] * dt;
      const k = Math.max(0, spark[i + 4] / spark[i + 5]);
      const size = Math.max(1, Math.round(s * spark[i + 6] * (0.4 + k * 0.6)));
      ctx.fillStyle = sparkColor[n];
      ctx.globalAlpha = Math.min(1, k * 2);
      ctx.fillRect(ox + Math.round(spark[i] * s) - (size >> 1), oy + Math.round(spark[i + 1] * s) - (size >> 1), size, size);
    }
    for (let n = 0; n < RINGS; n++) {
      const i = n * 6;
      if (ring[i + 4] <= 0) continue;
      ring[i + 4] -= dt;
      const k = 1 - Math.max(0, ring[i + 4] / ring[i + 5]);
      const grow = 1 - (1 - k) * (1 - k);
      const size = Math.max(2, Math.round(s * 0.13 * (1 - k)));
      ctx.fillStyle = ringColor[n];
      ctx.globalAlpha = 1 - k;
      for (let j = 0; j < 20; j++) {
        const a = (j / 20) * TAU;
        ctx.fillRect(
          ox + Math.round((ring[i] + Math.cos(a) * ring[i + 2] * grow) * s) - (size >> 1),
          oy + Math.round((ring[i + 1] + Math.sin(a) * ring[i + 3] * grow) * s) - (size >> 1),
          size, size,
        );
      }
    }
    ctx.globalAlpha = 1;
  }

  function defeated(e: Entity) {
    const x = e.x + e.w / 2;
    const y = e.y + e.h / 2;
    if (isBoss(e.kind)) {
      boomT = 1.6;
      boomNext = 0;
      boomX = x;
      boomY = y;
      boomW = e.w;
      flashT = 0.35;
      wave(x, y, 6, 6, 0.8, "#ffffff");
      explode(x, y, 40, 9, "#ffd23f");
      return;
    }
    const color = PUFF[e.kind] ?? "#ffffff";
    if (e.kind === "shot") return explode(x, y, 8, 3, color);
    explode(x, y, 16, 5, color);
    wave(x, y, 1, 1, 0.3, "#ffffff");
    // nube
    for (let i = 0; i < 8; i++) emit(x + Math.cos(i * 0.8) * 0.2, y + Math.sin(i * 0.8) * 0.2, Math.cos(i * 0.8) * 1.2, Math.sin(i * 0.8) * 1.2, 0.3, 0.36, 0, "#e8f0ff");
  }

  /** mira qué entidades del cuadro anterior quedaron derrotadas y anota las de ahora */
  function watch(world: World, dt: number) {
    if (world !== watchedWorld) {
      spark.fill(0);
      ring.fill(0);
      boomT = flashT = 0;
    } else if (world.zone === watchedZone) {
      for (let i = 0; i < watchedN; i++) if (watched[i]!.dead) defeated(watched[i]!);
    }
    watchedWorld = world;
    watchedZone = world.zone;
    const list = world.ents[world.zone];
    watchedN = 0;
    for (let i = 0; i < list.length && watchedN < WATCH; i++) {
      const e = list[i];
      if (!e.dead && (isBoss(e.kind) || PUFF[e.kind])) watched[watchedN++] = e;
    }

    if (boomT <= 0) return;
    boomT -= dt;
    boomNext -= dt;
    if (boomNext > 0) return;
    boomNext = 0.13;
    const n = Math.max(0, Math.floor(boomT * 40));
    const x = boomX + (((n * 37) % 11) / 10 - 0.5) * boomW * 1.4;
    const y = boomY + (((n * 23) % 13) / 12 - 0.5) * boomW;
    explode(x, y, 14, 5, BOOM[1 + (n % 4)]);
    wave(x, y, 1.4, 1.4, 0.35, BOOM[n % 2]);
  }

  /** golpe a un jefe: chispas en cuanto empieza el parpadeo */
  function bossSparks(e: Entity, dt: number) {
    if (dt <= 0 || e.hurtT <= 0 || e.hurtT + dt < BOSS.invuln) return;
    explode(e.x + e.w / 2, e.y + 0.2, 20, 6, "#ffd23f");
    wave(e.x + e.w / 2, e.y + 0.2, 2, 1.2, 0.35, "#ffffff");
  }

  /** x = centro, feet = pies, en celdas */
  function animate(world: World, x: number, feet: number, dt: number) {
    const p = world.player;
    const t = world.tuning;
    // otro mundo o reaparición: sin aplastón ni polvo heredados
    if (world !== lastWorld || Math.abs(x - lastX) > 1.5 || Math.abs(feet - lastFeet) > 1.5) {
      lastWorld = world;
      wasGrounded = p.grounded;
      lastVy = p.vy;
      lastX = x;
      walked = dx = dy = vdx = vdy = springT = dustT = ghostT = wallT = 0;
      dust.fill(0);
      ghost.fill(0);
      wasPounding = false;
      wasAirJump = p.airJump;
    }
    // el portal de llegada queda anotado en portalLock hasta que se sale de él
    arriveT = Math.max(0, arriveT - dt);
    if (world.portalLock && world.portalLock !== lastLock) {
      arriveT = ARRIVE_TIME;
      arriveColor = pieceByChar(world.portalLock)?.tint ?? "#ffffff";
    }
    lastLock = world.portalLock;
    const moved = Math.abs(x - lastX);
    lastX = x;
    lastFeet = feet;
    if (p.grounded && moved < 1) walked = moved < 0.001 ? 0 : walked + moved;

    springT = Math.max(0, springT - dt);
    // el rebote sale de los cambios de estado: world.events solo dura un paso
    const kicked = p.vy < -2 && ((wasGrounded && !p.grounded) || lastVy > 1);
    if (kicked) {
      dx = -0.1;
      dy = 0.12;
      vdx = vdy = 0;
    } else if (!wasGrounded && p.grounded && lastVy > 2) {
      const k = Math.min(1, lastVy / t.maxFall);
      dx = 0.18 * k;
      dy = -0.18 * k;
      vdx = vdy = 0;
      if (lastVy > 6)
        for (let i = 0; i < 6; i++) puff(x + (i - 2.5) * 0.1, feet, (i - 2.5) * 1.1, -0.3 - (i % 2) * 0.4);
    }

    // resorte: salto brusco hacia arriba con un resorte cerca de los pies
    if (p.vy < -8 && p.vy < lastVy - 8) {
      for (let cy = Math.floor(feet) - 1; cy <= Math.floor(feet) + 1; cy++)
        for (let cx = Math.floor(p.x - 0.2); cx <= Math.floor(p.x + t.width + 0.2); cx++)
          if (world.rows[cy]?.[cx] === PIECES.spring.ch) {
            springX = cx;
            springY = cy;
            springT = 0.22;
          }
    }
    // doble salto: onda bajo los pies y plumas
    if (wasAirJump && !p.airJump && !p.grounded && p.vy < 0) {
      wave(x, feet, 0.9, 0.28, 0.32, "#ffffff");
      for (let i = 0; i < 8; i++) emit(x + (i - 3.5) * 0.08, feet, (i - 3.5) * 0.9, 1.5 + (i % 3), 0.35, 0.13, 4, i % 2 ? "#cff4ff" : "#ffffff");
    }
    wasAirJump = p.airJump;
    // golpe hacia abajo que llega al piso
    if (wasPounding && !p.pounding && p.grounded) {
      wave(x, feet - 0.1, 2.2, 0.35, 0.4, "#ffe680");
      for (let i = 0; i < 14; i++) emit(x + (i - 6.5) * 0.06, feet - 0.1, (i - 6.5) * 0.9, -2 - (i % 4), 0.45, i % 3 ? 0.14 : 0.22, 14, i % 2 ? "#cfe6ff" : "#ffd23f");
      dx = 0.3;
      dy = -0.28;
    }
    wasPounding = p.pounding;
    // raspando la pared
    wallT -= dt;
    if (p.wall && !p.grounded && p.vy > 0 && wallT <= 0 && world.status === "play") {
      wallT = 0.05;
      const side = x + p.wall * (t.width / 2);
      emit(side, feet - 0.2, -p.wall * 0.8, -1, 0.3, 0.16, 2, "#cfe6ff");
      emit(side, feet - 0.9, -p.wall * 1.6, -0.5, 0.22, 0.09, 6, "#ffe680");
    }
    wasGrounded = p.grounded;
    lastVy = p.vy;

    dustT -= dt;
    if (dustT <= 0 && p.grounded && world.status === "play") {
      const sliding = p.slideT > 0;
      const skidding = p.vx * p.facing < 0 && Math.abs(p.vx) > SKID_SPEED;
      if (sliding || skidding || Math.abs(p.vx) > t.walkSpeed + 0.5) {
        // el polvo queda atrás; al frenar sale por delante, hacia donde venía
        const way = (Math.sign(p.vx) || p.facing) * (skidding ? 1 : -1);
        puff(x + way * 0.3, feet, way * (sliding || skidding ? 1.6 : 0.8), -0.6);
        dustT = sliding || skidding ? 0.04 : 0.09;
      }
    }

    // resorte amortiguado, en pasos chicos para que no se desarme con cuadros lentos
    for (let left = dt; left > 0; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120);
      vdx += (-420 * dx - 20 * vdx) * h;
      vdy += (-420 * dy - 20 * vdy) * h;
      dx += vdx * h;
      dy += vdy * h;
    }
  }

  /** estallido en píxeles; t = segundos desde que empezó */
  function burst(look: Look, x: number, y: number, s: number, t: number, left: number) {
    if (bitLook !== look) {
      bitLook = look;
      const pal = heroPalette(look.hero, look);
      bitColors = [pal.M, pal.S, pal.D, pal.w];
    }
    const size = Math.max(2, Math.round(s * 0.11));
    ctx.globalAlpha = Math.max(0, Math.min(1, left * 3));
    for (let i = 0; i < BITS; i++) {
      const a = (i / BITS) * TAU + (i % 3) * 0.3;
      const v = 2 + (i % 4) * 1.1;
      ctx.fillStyle = bitColors[i % bitColors.length];
      ctx.fillRect(Math.round(x + Math.cos(a) * v * t * s) - (size >> 1), Math.round(y + (Math.sin(a) * v * t + 9 * t * t) * s), size, size);
    }
    ctx.globalAlpha = 1;
  }

  /** chispas que se abren al salir de un portal */
  function arrival(x: number, y: number, s: number) {
    const k = 1 - arriveT / ARRIVE_TIME;
    const size = Math.max(2, Math.round(s * 0.14 * (1 - k)));
    ctx.fillStyle = arriveColor;
    ctx.globalAlpha = 1 - k;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + k * 3;
      const r = (0.25 + k * (i % 2 ? 1.3 : 0.9)) * s;
      ctx.fillRect(Math.round(x + Math.cos(a) * r * 0.75) - (size >> 1), Math.round(y + Math.sin(a) * r) - (size >> 1), size, size);
    }
    ctx.globalAlpha = 1;
  }

  /** copias que quedan atrás durante el dash */
  function afterimages(look: Look, world: World, x: number, feet: number, s: number, ox: number, oy: number, dt: number) {
    const p = world.player;
    ghostT -= dt;
    if (p.dashT > 0 && ghostT <= 0) {
      ghostT = GHOST_EVERY;
      const i = ghostNext * 4;
      ghostNext = (ghostNext + 1) % GHOSTS;
      ghost[i] = x;
      ghost[i + 1] = feet;
      ghost[i + 2] = p.facing;
      ghost[i + 3] = GHOST_LIFE;
      emit(x - p.facing * 0.4, feet - 0.3 - (ghostNext % 3) * 0.35, -p.facing * 4, 0, 0.18, 0.1, 0, "#ffffff");
    }
    const h = Math.round(s * HERO_CELLS);
    const w = Math.round((h * HERO_W) / HERO_H);
    for (let i = 0; i < GHOSTS * 4; i += 4) {
      if (ghost[i + 3] <= 0) continue;
      ghost[i + 3] -= dt;
      ctx.globalAlpha = Math.max(0, ghost[i + 3] / GHOST_LIFE) * 0.65;
      ctx.save();
      ctx.translate(ox + Math.round(ghost[i] * s), oy + Math.round(ghost[i + 1] * s));
      ctx.scale(ghost[i + 2], 1);
      ctx.drawImage(heroGhost(look.hero, "dash", look.detail), -Math.round(w / 2), -h, w, h);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function player(scene: Scene, world: World, s: number, ox: number, oy: number, dt: number) {
    const { cam, alpha, look: id } = scene;
    const p = world.player;
    const t = world.tuning;
    const x = p.px + (p.x - p.px) * alpha + t.width / 2;
    // al agacharse o reaparecer, y salta de golpe: ahí no se interpola
    const feet = (Math.abs(p.y - p.py) > 0.3 ? p.y : p.py + (p.y - p.py) * alpha) + p.h;
    animate(world, x, feet, dt);
    drawDust(s, ox, oy, dt);
    afterimages(id, world, x, feet, s, ox, oy, dt);

    // x sale del origen sin redondear: así no tiembla al correr
    const X = Math.round(canvas.width / 2 + (x - cam.x) * s);
    const Y = oy + Math.round(feet * s);

    if (world.status === "dying") {
      const spin = t.dieTime * 0.4;
      if (world.dieT < spin) hero(id, "hurt", X, Y - Math.round(Math.sin((world.dieT / spin) * Math.PI) * s * 0.6), s, p.facing, 1, 1, (world.dieT / spin) * TAU * p.facing);
      else burst(id, X, Y - s * 0.5, s, world.dieT - spin, t.dieTime - world.dieT);
      return;
    }
    if (world.status === "won") {
      const hop = p.grounded ? Math.abs(Math.sin(time * 6)) : 0;
      hero(id, hop > 0.3 || !p.grounded ? "win" : "idle", X, Y - Math.round(hop * s * 0.3), s, p.facing, 1, 1, 0);
      return;
    }

    const hurt = p.invulnT > t.invulnTime - 0.3;
    if (!hurt && p.invulnT > 0 && Math.floor(p.invulnT * 14) % 2) return; // parpadeo

    const speed = Math.abs(p.vx);
    let frame: HeroFrame = "idle";
    if (hurt) frame = "hurt";
    else if (p.slideT > 0) frame = "slide";
    else if (p.dashT > 0) frame = "dash";
    else if (p.pounding) frame = "pound";
    else if (!p.grounded && p.gliding) frame = "glide";
    else if (!p.grounded && p.wall && p.vy > 0) frame = "wall";
    else if (!p.grounded) frame = p.vy < 0 ? "jump" : "fall";
    else if (p.vx * p.facing < 0 && speed > SKID_SPEED) frame = "skid";
    else if (speed > t.walkSpeed + 0.5) frame = RUN[Math.floor(walked / RUN_STRIDE) % RUN.length];
    else if (speed > 0.3) frame = WALK[Math.floor(walked / WALK_STRIDE) % WALK.length];
    // quieto: respira y cada tanto parpadea
    else if (time % 3.7 > 3.55) frame = "blink";
    else if (time % 1.4 > 0.7) frame = "idle2";

    // al frenar el dibujo mira hacia donde venía; en la pared, hacia ella
    const facing = frame === "skid" ? Math.sign(p.vx) : frame === "wall" ? p.wall : p.facing;
    const squash = frame === "slide" ? 0 : 1;
    const pop = arriveT > 0 ? Math.min(1, 0.4 + (1 - arriveT / ARRIVE_TIME) * 1.2) : 1;
    if (frame === "pound") poundTrail(X, Y, s);
    if (frame === "glide") {
      const wing = heroGlider(id.hero);
      const gw = Math.round(s * 2);
      ctx.drawImage(wing, X - Math.round(gw / 2), Y - Math.round(s * (2.05 - Math.sin(time * 7) * 0.04)), gw, Math.round((gw * wing.height) / wing.width));
    }
    hero(id, frame, X, Y, s, facing, (1 + dx * squash) * pop, (1 + dy * squash) * pop, 0);
    if (arriveT > 0) arrival(X, Y - s * 0.7, s);
  }

  /** rayas de velocidad y el aire que se abre debajo */
  function poundTrail(X: number, Y: number, s: number) {
    const u = Math.max(1, Math.round(s / 16));
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 5; i++) {
      const k = (time * 5 + i * 0.23) % 1;
      ctx.globalAlpha = 0.7 * (1 - k);
      ctx.fillRect(X + Math.round((i - 2) * s * 0.22), Y - Math.round(s * (1.5 + k)), u, Math.round(s * 0.6));
    }
    ctx.fillStyle = "#ffe680";
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(X - Math.round(s * 0.42) + i * u * 2, Y + (i - 2) * u * 2, u * 3, u * 2);
      ctx.fillRect(X + Math.round(s * 0.42) - i * u * 2 - u * 3, Y + (i - 2) * u * 2, u * 3, u * 2);
    }
    ctx.globalAlpha = 1;
  }

  /** el recorrido punteado de lo que va y viene */
  function rail(e: Entity, s: number, ox: number, oy: number) {
    const vertical = e.kind === "sawV" || e.kind === "movingV";
    if (!e.d || (!vertical && e.kind !== "sawH" && e.kind !== "movingH")) return;
    const u = Math.max(1, Math.round(s / 16));
    const x = ox + Math.round((e.hx + e.w / 2) * s);
    const y = oy + Math.round((e.hy + e.h / 2) * s);
    const len = Math.round(e.d * s);
    if (vertical ? x < -s || x > canvas.width + s || y < 0 || y - len > canvas.height : y < -s || y > canvas.height + s || x > canvas.width || x + len < 0) return;
    ctx.fillStyle = "#dfe8ff";
    ctx.globalAlpha = 0.3;
    for (let i = 0; i <= len; i += u * 5) ctx.fillRect(vertical ? x - u : x + i - u, vertical ? y - i - u : y - u, u * 2, u * 2);
    ctx.globalAlpha = 1;
  }

  function draw(scene: Scene) {
    if (!view.w) resize();
    const { world, cam, mode } = scene;
    const level = scene.level.zones[scene.zone];
    const dt = Math.min(0.05, Math.max(0, scene.dt));
    time += dt;

    const W = canvas.width;
    const H = canvas.height;
    const s = cam.zoom * dpr;
    // el origen se redondea una sola vez: sin juntas entre celdas y el personaje no tiembla contra el suelo
    const ox = Math.round(W / 2 - cam.x * s);
    const oy = Math.round(H / 2 - cam.y * s);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    background(scene, s);

    const rows = world ? world.rows : level.rows;
    const x0 = Math.max(0, Math.floor(-ox / s));
    const y0 = Math.max(0, Math.floor(-oy / s));
    const x1 = Math.min(level.w, Math.ceil((W - ox) / s));
    const y1 = Math.min(level.h, Math.ceil((H - oy) / s));
    const spin = Math.floor(time * 8);
    const mark = world?.checkpoint?.zone === scene.zone ? world.checkpoint : null;

    const terrain = art.terrain[level.env];
    let shut = false; // la meta, cerrada mientras quede un jefe
    if (world) for (const list of world.ents) for (const e of list) if (!e.dead && isBoss(e.kind)) shut = true;
    wind(rows, level.h, s, ox, oy, Math.max(0, x0 - 1), Math.min(level.w, x1 + 1), y0, Math.min(level.h, y1 + FAN.height));

    let startX = -1;
    let startY = 0;
    // un margen de una celda para lo que sobresale
    for (let cy = Math.max(0, y0 - 1); cy < Math.min(level.h, y1 + 1); cy++) {
      const row = rows[cy];
      const top = oy + Math.round(cy * s);
      const h = oy + Math.round((cy + 1) * s) - top;
      for (let cx = Math.max(0, x0 - 1); cx < Math.min(level.w, x1 + 1); cx++) {
        const ch = row[cx];
        if (ch === ".") continue;
        const left = ox + Math.round(cx * s);
        const w = ox + Math.round((cx + 1) * s) - left;
        if (ch === PIECES.ground.ch) ctx.drawImage(cy === 0 || !isSolid(rows[cy - 1][cx]) ? terrain.groundTop : terrain.ground, left, top, w, h);
        else if (ch === PIECES.rock.ch) ctx.drawImage(terrain.rock, left, top, w, h);
        else if (ch === PIECES.platform.ch) ctx.drawImage(terrain.platform, left, top, w, h);
        else if (ch === PIECES.spikes.ch) ctx.drawImage(art.spikes, left, top, w, h);
        else if (ch === PIECES.spring.ch) {
          const down = mode === "play" && springT > 0.08 && cx === springX && cy === springY;
          ctx.drawImage(art.spring[down ? 1 : 0], left, top, w, h);
        } else if (ch === PIECES.coin.ch) {
          const bob = Math.round(Math.sin(time * 3 + cx) * h * 0.05);
          ctx.drawImage(art.coin[(spin + cx) % art.coin.length], left, top + bob, w, h);
        } else if (ch === PIECES.checkpoint.ch) {
          const up = !!mark && mark.x === cx && mark.y === cy;
          const tall = Math.round(h * 1.5);
          ctx.drawImage(art.flag[up ? 1 : 0], left, top + h - tall, w, tall);
        } else if (ch === PIECES.goal.ch) {
          const size = Math.round(s * 1.2 * (1 + Math.sin(time * 3) * 0.06));
          const gx = left + Math.round((w - size) / 2);
          const gy = top + Math.round((h - size) / 2);
          ctx.globalAlpha = 0.18 + Math.sin(time * 3) * 0.06;
          ctx.fillStyle = "#ffe680";
          ctx.beginPath();
          ctx.arc(left + w / 2, top + h / 2, s * 0.75, 0, TAU);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.globalAlpha = shut ? 0.3 : 1;
          ctx.drawImage(art.goal, gx, gy, size, size);
          ctx.globalAlpha = 1;
        } else if (ch === PIECES.start.ch) {
          startX = cx;
          startY = cy;
        } else {
          const piece = pieceByChar(ch);
          if (piece?.gate) ctx.drawImage(art.gates[piece.gate][blocks(piece, !!world?.switched) ? 0 : 1], left, top, w, h);
          else if (world && piece?.touch === "switch") {
            const p = world.player;
            const down = world.buttonLock && Math.abs(p.x + world.tuning.width / 2 - cx - 0.5) < 0.9 && Math.abs(p.y + p.h - cy - 0.5) < 1.2;
            ctx.drawImage(art.button[down ? 2 : world.switched ? 1 : 0], left, top, w, h);
          } else other(ch, rows, cx, cy, left, top, w, h);
        }
      }
    }

    if (mode === "edit") editor(scene, s, ox, oy, x0, y0, x1, y1, startX, startY);
    else if (world) {
      const a = world.status === "play" ? scene.alpha : 1;
      watch(world, dt);
      const list = world.ents[world.zone];
      // rieles de sierras y plataformas, por detrás
      for (let i = 0; i < list.length; i++) rail(list[i], s, ox, oy);
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (e.dead) continue;
        const x = e.px + (e.x - e.px) * a;
        const y = e.py + (e.y - e.py) * a;
        if (isBoss(e.kind)) bossSparks(e, dt);
        // fuera de la vista no se dibuja (el rayo del láser baja d celdas)
        const tall = e.kind === "laser" ? e.d + 1 : e.h;
        if (x > x1 + 2 || x + e.w < x0 - 2 || y > y1 + 2 || y + tall < y0 - 2) continue;
        drawEntity(ctx, e, ox + Math.round(x * s), oy + Math.round(y * s), Math.round(e.w * s), Math.round(e.h * s), time);
      }
      player(scene, world, s, ox, oy, dt);
      effects(s, ox, oy, dt);
    }
    if (art.backdrops[level.env].fx === "snow") snow(scene, s);
    if (flashT > 0 && mode === "play") {
      flashT -= dt;
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = Math.max(0, flashT * 1.8);
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
  }

  /** el resto de las piezas: animación, flotado y portales */
  function other(ch: string, rows: string[], cx: number, cy: number, left: number, top: number, w: number, h: number) {
    const piece = pieceByChar(ch);
    if (!piece) return;
    let frames = art.tiles[piece.id];
    if (piece.id === "lava" && cy > 0 && rows[cy - 1][cx] === ch) frames = art.lavaDeep;
    // las antenas titilan desfasadas; cintas, lava y portales van todos juntos
    const shift = piece.id === "antenna" ? cx : 0;
    const img = frames[(Math.floor(time * (FPS[piece.id] ?? 0)) + shift) % frames.length];
    if (piece.touch === "portal") {
      const tall = Math.round(h * 1.5);
      ctx.drawImage(img, left, top + h - tall, w, tall);
    } else if (piece.touch === "gem" || piece.touch === "life" || piece.touch === "key") {
      const bob = Math.round(Math.sin(time * 3 + cx) * h * 0.08);
      ctx.drawImage(img, left, top + bob, w, h);
      // destello de la gema
      const glint = (time * 0.8 + cx * 0.37) % 1;
      if (piece.touch === "gem" && glint < 0.25) {
        const u = Math.max(1, Math.round(w / 16));
        const gx = left + Math.round(w * (0.25 + glint));
        const gy = top + bob + Math.round(h * 0.28);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(gx - u, gy, u * 3, u);
        ctx.fillRect(gx, gy - u, u, u * 3);
      }
    } else ctx.drawImage(img, left, top, w, h);
  }

  /** columnas de aire de los ventiladores, cortadas por lo sólido (como en la física) */
  function wind(rows: string[], tall: number, s: number, ox: number, oy: number, x0: number, x1: number, y0: number, y1: number) {
    const thick = Math.max(1, Math.round(s / 16));
    for (let cy = y0; cy < Math.min(tall, y1); cy++)
      for (let cx = x0; cx < x1; cx++) {
        if (rows[cy][cx] !== PIECES.fan.ch) continue;
        let n = 0;
        while (n < FAN.height && cy - n - 1 >= 0 && !isSolid(rows[cy - n - 1][cx])) n++;
        if (!n) continue;
        const left = ox + Math.round(cx * s);
        const w = ox + Math.round((cx + 1) * s) - left;
        const bottom = oy + Math.round(cy * s);
        const high = bottom - (oy + Math.round((cy - n) * s));
        ctx.fillStyle = "#bff4ee";
        ctx.globalAlpha = 0.09;
        ctx.fillRect(left, bottom - high, w, high);
        // rayas que suben y se apagan arriba
        const len = Math.round(s * 0.4);
        for (let i = 0; i < n * 2; i++) {
          const t = (time * 1.4 + i / (n * 2) + (i % 3) * 0.07) % 1;
          const y = bottom - Math.round(t * high);
          ctx.globalAlpha = 0.55 * (1 - t);
          ctx.fillRect(left + Math.round(w * (0.12 + ((i * 5 + cx) % 8) * 0.1)), Math.max(bottom - high, y - len), thick, Math.min(len, y - (bottom - high)));
        }
        ctx.globalAlpha = 1;
      }
  }

  function editor(scene: Scene, s: number, ox: number, oy: number, x0: number, y0: number, x1: number, y1: number, startX: number, startY: number) {
    const level = scene.level.zones[scene.zone];
    const W = canvas.width;
    const H = canvas.height;
    const left = ox;
    const top = oy;
    const right = ox + Math.round(level.w * s);
    const bottom = oy + Math.round(level.h * s);
    const line = Math.max(1, Math.round(dpr));

    // grilla
    ctx.fillStyle = "rgba(160,210,255,.16)";
    for (let x = x0; x <= x1; x++) ctx.fillRect(ox + Math.round(x * s), Math.max(0, top), line, Math.min(H, bottom) - Math.max(0, top));
    for (let y = y0; y <= y1; y++) ctx.fillRect(Math.max(0, left), oy + Math.round(y * s), Math.min(W, right) - Math.max(0, left), line);

    // fuera del nivel, oscurecido; borde del nivel
    ctx.fillStyle = "rgba(4,7,24,.6)";
    if (top > 0) ctx.fillRect(0, 0, W, top);
    if (bottom < H) ctx.fillRect(0, bottom, W, H - bottom);
    if (left > 0) ctx.fillRect(0, Math.max(0, top), left, Math.min(H, bottom) - Math.max(0, top));
    if (right < W) ctx.fillRect(right, Math.max(0, top), W - right, Math.min(H, bottom) - Math.max(0, top));
    ctx.strokeStyle = "#57e1ff";
    ctx.lineWidth = 2 * dpr;
    ctx.strokeRect(left, top, right - left, bottom - top);

    if (startX >= 0) {
      const x = ox + Math.round(startX * s);
      const y = oy + Math.round(startY * s);
      const size = Math.round(s);
      ctx.fillStyle = "rgba(47,230,176,.22)";
      ctx.fillRect(x, y, size, size);
      ctx.strokeStyle = "#2fe6b0";
      ctx.setLineDash([s * 0.15, s * 0.1]);
      ctx.strokeRect(x, y, size, size);
      ctx.setLineDash([]);
      hero(scene.look, time % 1.4 > 0.7 ? "idle2" : "idle", x + Math.round(size / 2), y + size, s, 1, 1, 1, 0);
    }
  }

  return { resize, draw };
}
