import type { Tuning } from "./types";

/** paso fijo de la física */
export const STEP = 1 / 120;

export const TUNING: Tuning = {
  width: 0.7,
  height: 1.35,
  walkSpeed: 6.5,
  sprintSpeed: 12.5,
  accelGround: 60,
  decelGround: 70,
  turnAccel: 110,
  accelAir: 45,
  decelAir: 30,
  jumpHeight: 3.2,
  sprintJumpHeight: 4.2,
  timeToApex: 0.36,
  fallMult: 1.6,
  cutMult: 3,
  apexSpeed: 2.5,
  apexMult: 0.55,
  maxFall: 22,
  coyote: 0.1,
  buffer: 0.12,
  cornerFix: 0.25,
  slideTime: 0.45,
  slideHeight: 0.75,
  springHeight: 6,
  invulnTime: 1.2,
  dieTime: 0.9,
};

/** pisos especiales: factores sobre los números normales */
export const SURFACE = {
  ice: { accel: 0.25, decel: 0.12, turn: 0.2 },
  mud: { speed: 0.5, jump: 0.55 },
  /** celdas/s que arrastra la cinta */
  belt: 3,
};

/** ventilador: alto de la columna, velocidad a la que sube y cuánto empuja */
export const FAN = { height: 6, speed: 8, accel: 100 };

/** la lava toca desde esta altura de su celda (0 = arriba) */
export const LAVA_TOP = 0.3;

export const LEVEL = {
  height: 15, maxH: 60, hStep: 5, segment: 20, minW: 40, maxW: 200, maxZones: 4, maxHearts: 10, slots: 5,
  /** límites de los mapas de fábrica (Aventura y pista) */
  builtin: { minW: 20, maxW: 600, maxZones: 8 },
};

/** gravedad baja: factores sobre la gravedad, la velocidad de salto y la caída máxima */
export const LOW_GRAVITY = { gravity: 0.55, jump: 0.9, maxFall: 0.7 };

export const DASH = { time: 0.16, speed: 22, cooldown: 0.4 };
/** salto de pared: impulso hacia afuera, tiempo sin control y velocidad al raspar */
export const WALL = { push: 9, lock: 0.16, slide: 4 };
export const POUND = { speed: 28 };
export const GLIDE = { fall: 3 };
/** rebote al pisar (alto en celdas): normal y con salto apretado */
export const STOMP = { bounce: 1.8, high: 3.4 };

/** tamaños (celdas), velocidades (celdas/s) y relojes (s) de lo que se mueve */
export const ENTITY = {
  walker: { w: 0.8, h: 0.8, speed: 2 },
  flyer: { w: 0.8, h: 0.6, speed: 2.5, range: 3, wave: 0.7 },
  jumper: { w: 0.8, h: 0.8, speed: 2, jump: 13, wait: 1.2 },
  platform: { w: 2, h: 0.4, speed: 2.5, range: 6, pause: 0.6 },
  saw: { size: 0.9, speed: 3.5, range: 6, pause: 0.1 },
  laser: { period: 3, on: 1.4 },
  cannon: { period: 2.5 },
  shot: { size: 0.5, speed: 6, life: 6 },
  gravity: 40,
  maxFall: 18,
};

/** jefes: golpes, invulnerabilidad entre golpes, cuánto se alejan de su celda y tamaños */
export const BOSS = {
  hp: 3,
  invuln: 1.2,
  range: 6,
  size: { drone: [2, 1.2], golem: [2, 1.8], yeti: [1.8, 2], octopus: [2.2, 1.6], core: [2.4, 2] },
};

export const CAMERA = {
  /** celdas visibles de alto al jugar */
  tilesHigh: 11,
  /** celdas visibles de ancho como mínimo (pantallas angostas) */
  minTilesWide: 14,
  /** suavizado: 1 - exp(-k*dt) */
  kx: 8,
  ky: 6,
  kLook: 3,
  lookAhead: 1.5,
  /** banda muerta vertical en el aire */
  deadY: 2,
  /** caída larga: desde esta velocidad y esta distancia bajo el centro, la cámara mira hacia abajo */
  diveSpeed: 16,
  diveFrom: 1.6,
  lookDown: 3,
  kDive: 8,
  minZoom: 16,
  /** editor: celdas de al menos estos px, y lugar a la derecha y arriba del mapa para los botones «+» (px) */
  editMinZoom: 34,
  editMargin: 68,
  maxZoom: 96,
};
