/* Contratos del videojuego. Distancias en celdas, tiempos en segundos, +y hacia abajo. */

export type Mode = "edit" | "play";
export type PieceId =
  | "ground" | "rock" | "platform" | "ice" | "mud" | "conveyorL" | "conveyorR" | "fan"
  | "spikes" | "lava"
  | "spring" | "coin" | "gem" | "life" | "keyRed" | "keyBlue" | "keyYellow" | "doorRed" | "doorBlue" | "doorYellow"
  | "checkpoint" | "start" | "goal" | "portalCyan" | "portalOrange" | "portalGreen" | "portalViolet"
  | "plant" | "lamp" | "antenna" | "crystal"
  | "movingH" | "movingV" | "sawH" | "sawV" | "laser" | "cannonL" | "cannonR" | "button" | "blockOn" | "blockOff"
  | "walker" | "flyer" | "jumper" | BossPiece;
export type BossPiece = "bossDrone" | "bossGolem" | "bossYeti" | "bossOctopus" | "bossCore";
export type BossKind = "drone" | "golem" | "yeti" | "octopus" | "core";
export type EnemyKind = "walker" | "flyer" | "jumper";
/** todo lo que se mueve o tiene reloj propio; "shot" es el proyectil (cañones y Máquina central) */
export type EntityKind = EnemyKind | BossKind | "movingH" | "movingV" | "sawH" | "sawV" | "laser" | "cannonL" | "cannonR" | "shot";
export type PowerId = "speed1" | "speed2" | "jump1" | "jump2" | "doubleJump" | "dash" | "wallJump" | "pound" | "glide";
export type Category = "terreno" | "peligros" | "objetos" | "enemigos" | "especiales" | "adornos";
export type KeyColor = "red" | "blue" | "yellow";
export type Surface = "ice" | "mud" | "left" | "right";
export type Env = "city" | "cave" | "ice" | "space" | "ultra";
export type HeroId = "explorer" | "astronaut" | "ninja" | "fox" | "knight" | "alien";
export type Tool = PieceId | "erase" | "pan";

export interface Piece {
  id: PieceId;
  /** carácter con el que se guarda en el nivel */
  ch: string;
  name: string;
  /** cajón del selector de piezas */
  category: Category;
  solid: boolean;
  /** solo puede haber una en todo el nivel: al ponerla se mueve, y no se borra */
  unique?: boolean;
  /** tope de celdas en todo el nivel (portales: 2); al pasarlo se mueve una */
  max?: number;
  /** qué pasa al tocarla */
  touch?: "goal" | "hurt" | "spring" | "coin" | "checkpoint" | "portal" | "key" | "gem" | "life" | "lava" | "switch";
  /** al empezar la partida la celda se convierte en esta entidad (laser y cañones además siguen siendo sólidos) */
  entity?: EntityKind;
  /** bloque de interruptor: "on" es sólido hasta tocar un botón, "off" al revés */
  gate?: "on" | "off";
  /** solo para niveles de fábrica (jefes): no sale en el editor y parseLevel lo rechaza */
  builtinOnly?: boolean;
  /** cómo se comporta el piso al pisarlo (solo sólidas) */
  surface?: Surface;
  /** sopla hacia arriba: columna de FAN.height celdas, cortada por algo sólido */
  fan?: boolean;
  /** color de la llave (touch "key") o de la puerta (sólida que se abre) */
  key?: KeyColor;
  door?: KeyColor;
  /** color representativo (iconos, minimapa) */
  tint: string;
  /** plataforma fina: solo frena al caer desde arriba, y se baja con abajo + salto */
  oneWay?: boolean;
}

export interface Zone {
  env: Env;
  /** niveles propios: múltiplo de LEVEL.segment entre LEVEL.minW y maxW. De fábrica: LEVEL.builtin */
  w: number;
  /** entre LEVEL.height y LEVEL.maxH */
  h: number;
  /** nombre del barrio (pista de pruebas) */
  name?: string;
  /** gravedad baja en toda la zona */
  lowGravity?: boolean;
  /** h textos de w caracteres, "." = vacío */
  rows: string[];
}

export interface Level {
  /** parseLevel migra las versiones 1 y 2 */
  v: 3;
  name: string;
  opts: { hearts: number };
  /** de 1 a LEVEL.maxZones; inicio y meta son únicos en todo el nivel */
  zones: Zone[];
}

export interface Pos {
  zone: number;
  x: number;
  y: number;
}

/** cambio de zonas: si no se pudo, blocked dice qué piezas (inicio/meta) lo impiden (vacío = límite o valor no válido) */
export interface EditResult {
  ok: boolean;
  blocked: PieceId[];
}

export interface Warning {
  code: "no-start" | "no-goal" | "portal" | "door";
  text: string;
  /** dónde está el problema, si hay un lugar */
  at?: Pos;
}

/** aspecto del personaje; los colores son "#rrggbb" */
export interface Look {
  hero: HeroId;
  main: string;
  secondary: string;
  detail: string;
}

/** Números del movimiento. Van como datos para que después cada alumno cambie su personaje. */
export interface Tuning {
  width: number;
  height: number;
  walkSpeed: number;
  /** con Shift */
  sprintSpeed: number;
  accelGround: number;
  decelGround: number;
  turnAccel: number;
  accelAir: number;
  decelAir: number;
  jumpHeight: number;
  /** salto a toda velocidad (se interpola según |vx|) */
  sprintJumpHeight: number;
  timeToApex: number;
  fallMult: number;
  cutMult: number;
  apexSpeed: number;
  apexMult: number;
  maxFall: number;
  coyote: number;
  buffer: number;
  cornerFix: number;
  slideTime: number;
  slideHeight: number;
  /** altura del salto del resorte */
  springHeight: number;
  invulnTime: number;
  dieTime: number;
}

export type Button = "left" | "right" | "down" | "jump" | "run" | "dash";

export interface InputState {
  left: boolean;
  right: boolean;
  down: boolean;
  jump: boolean;
  run: boolean;
  /** queda en true hasta que un paso de la física lo consume (lo pone en false) */
  jumpPressed: boolean;
  dash: boolean;
  /** como jumpPressed */
  dashPressed: boolean;
}

export interface Input {
  state: InputState;
  /** source distingue tecla o dedo: soltar uno no anula otro que sigue apretado */
  set(btn: Button, source: string, on: boolean): void;
  reset(): void;
  /** devuelve la función que saca los listeners */
  attachKeyboard(): () => void;
}

/** x, y = esquina superior izquierda de la caja de colisión; px, py = posición del paso anterior */
export interface Player {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  grounded: boolean;
  coyoteT: number;
  bufferT: number;
  jumping: boolean;
  /** alto actual de la caja (baja al deslizarse; y se ajusta para que los pies no se muevan) */
  h: number;
  /** > 0 mientras se desliza */
  slideT: number;
  /** > 0 = invulnerable (parpadea) */
  invulnT: number;
  /** > 0 mientras atraviesa una plataforma fina hacia abajo */
  dropT: number;
  /** ya se usó este apretón de abajo (un deslizamiento por apretón) */
  slideSpent: boolean;
  /** id de la plataforma móvil sobre la que está parado, o 0 */
  ride: number;
  /** > 0 mientras dura el dash */
  dashT: number;
  dashCool: number;
  /** queda un dash (vuelve al tocar el piso, pared o pisar algo) */
  dashReady: boolean;
  /** saltó saliendo de un dash: en el aire no pierde el envión */
  boost: boolean;
  /** queda el salto en el aire (doble salto) */
  airJump: boolean;
  /** > 0 sin control horizontal (salto de pared) */
  lockT: number;
  /** golpe hacia abajo en curso */
  pounding: boolean;
  /** pared que está raspando (-1 izquierda, 1 derecha, 0 ninguna); solo con wallJump */
  wall: -1 | 0 | 1;
  gliding: boolean;
}

/** x, y = esquina superior izquierda; px, py = paso anterior. Solo datos planos (se clona copiando el objeto) */
export interface Entity {
  /** único en el mundo, > 0 */
  id: number;
  kind: EntityKind;
  x: number;
  y: number;
  px: number;
  py: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  dir: 1 | -1;
  /** reloj propio: solo avanza con su zona activa */
  t: number;
  cool: number;
  /** posición de partida */
  hx: number;
  hy: number;
  /** largo del recorrido (plataformas y sierras) o del rayo (láser), en celdas */
  d: number;
  /** golpes que le faltan (jefes: 3; el resto 1) */
  hp: number;
  /** > 0 = jefe recién pisado: ni daña ni recibe daño */
  hurtT: number;
  /** derrotado o gastado: no se dibuja; se saca en el paso siguiente */
  dead: boolean;
}

export type GameEvent =
  | { type: "jump" }
  | { type: "land"; speed: number }
  | { type: "goal" }
  | { type: "fall" }
  | { type: "slide" }
  | { type: "spring" }
  | { type: "coin" }
  | { type: "checkpoint" }
  | { type: "hurt" }
  | { type: "die" }
  | { type: "key" }
  | { type: "door" }
  | { type: "gem" }
  | { type: "life" }
  | { type: "lava" }
  | { type: "dash" }
  | { type: "doubleJump" }
  | { type: "wallJump" }
  /** el golpe hacia abajo llegó al piso */
  | { type: "pound" }
  /** enemigo o proyectil derrotado; x, y = su centro (para efectos) */
  | { type: "stomp"; x: number; y: number; kind: EntityKind }
  | { type: "bossHit"; x: number; y: number; kind: BossKind }
  | { type: "bossDown"; x: number; y: number; kind: BossKind }
  | { type: "button" }
  | { type: "shot" }
  /** teletransporte por portal: la cámara salta */
  | { type: "portal" }
  /** el jugador fue teletransportado (pozo o nivel reiniciado): la cámara salta */
  | { type: "respawn" };

export interface World {
  /** no se modifica durante la partida */
  level: Level;
  /** zona donde está el jugador */
  zone: number;
  /** copia de las filas de cada zona, que sí cambian (cosas juntadas, puertas abiertas) */
  zones: string[][];
  /** === zones[zone] */
  rows: string[];
  tuning: Tuning;
  player: Player;
  /** eventos del último paso (se vacía al empezar cada step) */
  events: GameEvent[];
  status: "play" | "dying" | "won";
  /** segundos que lleva la animación de muerte */
  dieT: number;
  hearts: number;
  coins: number;
  totalCoins: number;
  gems: number;
  totalGems: number;
  /** llaves juntadas (arreglo nuevo en cada cambio) */
  keys: KeyColor[];
  /** carácter del portal por el que salió: ese color no actúa hasta dejar de tocarlo */
  portalLock: string | null;
  /** celda del último checkpoint tocado */
  checkpoint: Pos | null;
  time: number;
  /** poderes activos (no se modifica) */
  powers: readonly PowerId[];
  /** vidas infinitas: el daño golpea pero no resta corazones */
  infinite: boolean;
  /** golpes recibidos en este intento (0 = estrella de no perder vidas) */
  damage: number;
  /** entidades de cada zona; solo se simulan las de la zona actual */
  ents: Entity[][];
  nextId: number;
  /** un botón invirtió los bloques de interruptor */
  switched: boolean;
  /** sigue tocando el botón: no vuelve a actuar hasta soltarlo */
  buttonLock: boolean;
}

export interface WorldOptions {
  powers?: readonly PowerId[];
  infinite?: boolean;
  tuning?: Tuning;
}

/** x, y = centro de la vista en celdas; zoom = px CSS por celda; look = anticipación horizontal actual */
export interface Camera {
  x: number;
  y: number;
  zoom: number;
  look: number;
  /** la cámara está acompañando una caída larga */
  dive?: boolean;
}

/** tamaño del canvas en px CSS */
export interface View {
  w: number;
  h: number;
}

export type SoundName = "jump" | "land" | "goal" | "fall" | "slide" | "spring" | "coin" | "checkpoint" | "hurt" | "die" | "key" | "door" | "gem" | "life" | "lava" | "portal" | "paint" | "erase" | "dash" | "doubleJump" | "wallJump" | "pound" | "stomp" | "bossHit" | "bossDown" | "button" | "shot";

export interface Scene {
  level: Level;
  /** null en el editor */
  world: World | null;
  cam: Camera;
  mode: Mode;
  /** zona que se dibuja: level.zones[zone] (jugando es world.zone y las filas son world.rows) */
  zone: number;
  look: Look;
  /** 0..1 entre el paso anterior y el actual */
  alpha: number;
  /** segundos desde el cuadro anterior, para animaciones */
  dt: number;
}

export interface Renderer {
  /** ajusta el canvas a su tamaño en pantalla (dpr máximo 2) y devuelve la vista */
  resize(): View;
  draw(scene: Scene): void;
}

/** una celda cambiada: un trazo es un Change[] y es una sola entrada de deshacer */
export interface Change extends Pos {
  before: string;
  after: string;
}

/** foto del nivel para deshacer (zone = la que se estaba editando) */
export interface Memento {
  level: Level;
  zone: number;
}

export interface History {
  /** estado ANTERIOR al cambio (ese objeto no se debe seguir modificando) */
  push(before: Memento): void;
  /** recibe el estado actual y devuelve el que hay que poner, o null */
  undo(current: Memento): Memento | null;
  redo(current: Memento): Memento | null;
  canUndo(): boolean;
  canRedo(): boolean;
  clear(): void;
}

export interface EditorContext {
  level(): Level;
  /** zona que se está editando */
  zone(): number;
  /** el editor modifica la cámara al mover y hacer zoom */
  cam: Camera;
  tool(): Tool;
  enabled(): boolean;
  /** el editor ya aplicó los cambios al nivel; esto los anota en el historial y guarda */
  commit(changes: Change[]): void;
}

export interface Editor {
  /** termina el trazo en curso y olvida los punteros */
  flush(): void;
  /** saca los listeners */
  detach(): void;
}

/** getSnapshot solo cambia cuando cambia algo de acá (los arreglos y objetos mantienen su referencia) */
export interface Snapshot {
  mode: Mode;
  /** false en la pista de pruebas: no hay modo edición ni se guarda */
  editable: boolean;
  /** pieza o herramienta elegida */
  tool: Tool;
  /** últimas piezas elegidas, la más nueva primero (máximo 6) */
  recent: PieceId[];
  canUndo: boolean;
  canRedo: boolean;
  /** sube con cada cambio del nivel: sirve para redibujar el minimapa */
  revision: number;
  name: string;
  /** zona editada, o la del jugador al jugar */
  zone: number;
  zones: { env: Env; w: number; h: number; name?: string }[];
  warnings: Warning[];
  status: World["status"];
  hearts: number;
  /** corazones del nivel, o los actuales si juntó vidas de más */
  maxHearts: number;
  /** corazones con los que arranca el nivel (opts.hearts) */
  startHearts: number;
  coins: number;
  totalCoins: number;
  gems: number;
  totalGems: number;
  keys: KeyColor[];
  look: Look;
  ready: boolean;
  /** pista o Aventura: el consejo del nivel ("" si no hay) */
  tip: string;
  /** poderes con los que se está jugando (botón de dash, ayuda) */
  powers: readonly PowerId[];
  /** vidas infinitas (pista) */
  infinite: boolean;
  /** ya perdió algún corazón en este intento */
  damaged: boolean;
  /** jefe del nivel mientras se juega; here = el jugador está en su zona */
  boss: { kind: BossKind; name: string; hp: number; max: number; here: boolean } | null;
  /** solo al ganar un nivel de Aventura */
  result: Result | null;
}

export interface Result {
  /** máscara de este intento (STAR de progress.ts: llegar 1, gemas 2, sin daño 4) */
  stars: number;
  /** máscara guardada para el nivel (lo mejor de todos los intentos) */
  best: number;
  /** estrellas totales de la Aventura, ya sumadas */
  total: number;
  /** personajes que se ganaron con este resultado */
  unlocked: HeroId[];
}

export interface Progress {
  /** por id de nivel ("w1n1"): máscara de estrellas ganadas */
  stars: Record<string, number>;
  /** poderes elegidos */
  powers: PowerId[];
}

export interface AventuraLevel {
  /** "w{mundo}n{1..8}": no renombrar (el progreso se guarda por id) */
  id: string;
  name: string;
  tip: string;
  level: Level;
}

export interface AventuraWorld {
  n: number;
  title: string;
  subtitle: string;
  env: Env;
  boss: BossKind;
  /** en orden; el 8.º es el del jefe */
  levels: AventuraLevel[];
}

export type Source = number | "pista" | (string & {});

export interface Minimap {
  /** filas de la zona actual (no modificar) */
  rows: string[];
  w: number;
  h: number;
  /** lo que muestra la cámara, en celdas */
  view: { x: number; y: number; w: number; h: number };
}

export interface GameOptions {
  /** índice de nivel propio (0..LEVEL.slots-1; vacío = se crea), "pista" o un id de Aventura ("w1n1") */
  source: Source;
  /** por defecto "edit"; la pista y la Aventura siempre arrancan jugando */
  startMode?: Mode;
}

/* Los cambios de nivel (zonas, ambiente, largo, nombre, corazones, reset) solo actúan en modo edición
   con el juego listo (snapshot.ready), se pueden deshacer y se guardan solos. */
export interface Game {
  input: Input;
  setMode(mode: Mode): void;
  setTool(tool: Tool): void;
  undo(): void;
  redo(): void;
  /** deja el nivel como uno nuevo (con el mismo nombre) */
  resetLevel(): void;
  setZone(index: number): void;
  /** agrega al final y pasa a esa zona */
  addZone(env: Env): EditResult;
  removeZone(index: number): EditResult;
  /** ambiente de la zona actual */
  setEnv(env: Env): void;
  /** largo de la zona actual */
  setLength(w: number): EditResult;
  /** alto de la zona actual: crece y se achica por arriba */
  setZoneHeight(h: number): EditResult;
  /** solo con vidas infinitas (pista) y jugando: lleva al jugador al comienzo de esa zona */
  jumpToZone(index: number): void;
  setName(name: string): void;
  setHearts(hearts: number): void;
  /** leer en cada cuadro (la cámara se mueve sin avisar) o al cambiar snapshot.revision */
  getMinimap(): Minimap;
  /** centra la cámara del editor en esa celda */
  panTo(x: number, y: number): void;
  /** héroe con sus colores de fábrica */
  setHero(hero: HeroId): void;
  setLook(look: Look): void;
  /** guarda el trazo en curso y suelta todo */
  destroy(): void;
  subscribe(fn: () => void): () => void;
  /** devuelve el mismo objeto mientras nada cambie (para useSyncExternalStore) */
  getSnapshot(): Snapshot;
}

/* Firmas que exporta cada módulo:
   config.ts   STEP · TUNING · SURFACE · FAN · LAVA_TOP · CAMERA · LOW_GRAVITY · DASH · WALL · POUND · GLIDE · STOMP · ENTITY · BOSS
               LEVEL {height (alto mínimo y normal), maxH, hStep, segment, minW, maxW, maxZones, maxHearts, slots, builtin {minW, maxW, maxZones}}
   pieces.ts   EMPTY · PIECES · PIECE_LIST (en orden de selector) · CATEGORIES: {id: Category, name}[] · pieceByChar(ch)
               blocks(piece | undefined, switched): boolean (sólida ahora) · BOSS_NAMES: Record<BossKind, string> · isBoss(kind)
   level.ts    blankLevel(name?): Level · parseLevel(raw: unknown): Level | null (solo niveles propios) · ENVS
               cloneLevel(l) · getCell(zone,x,y): string (fuera ".") · setCell(zone,x,y,ch): void (fuera no hace nada)
               find(l,ch): Pos | null · findAll(l,ch): Pos[] · addZone(l,env): EditResult · removeZone(l,i): EditResult
               resizeZone(l,i,w): EditResult · resizeHeight(l,i,h): EditResult · warnings(l): Warning[]
   pista.ts    pistaLevel(): Level
   entities.ts createEntities(rows, nextId): {rows, ents, nextId} · updateEntities(world, dt): void
   physics.ts  createWorld(level: Level, options?: WorldOptions): World · step(w, input: InputState, dt): void
               cloneWorld(w): World (para el solucionador: copia independiente, events vacío) · warp(w, zone): void
               bossOf(w): {entity, zone} | null (el jefe del nivel, también derrotado)
   powers.ts   POWERS: {id, name, text, cost, needs?}[] · ALL_POWERS: PowerId[] · applyPowers(tuning, powers): Tuning
   progress.ts STAR {goal:1, gems:2, unhurt:4} · HERO_STARS: Record<HeroId, number> · MAX_STARS
               isProfe() · loadProgress(profe?) · saveProgress(p, profe?) · starCount(mask) · totalStars(p) · starsOf(world): number
               addResult(p, id, mask): {progress, unlocked: HeroId[]} · levelOpen(p, id, profe?) · heroOpen(p, hero, profe?)
               powerPoints(total) · spentPoints(powers) · freePoints(p, profe?) · canBuy(p, id, profe?) · togglePower(p, id, profe?): Progress
   aventura/index.ts  WORLDS: AventuraWorld[] (5) · findLevel(id): AventuraLevel | null · nextId(id): string | null (dentro del mundo)
   aventura/build.ts  zone(env, chunks, opts?): Zone · lvl(id, name, tip, zones, hearts?): AventuraLevel · checkLevel(l: AventuraLevel): string[]
   camera.ts   followCamera(cam, world, alpha, view, dt): void  (también fija cam.zoom en modo juego)
               zoomFor(view): number · clampCamera(cam, zone: {w,h}, view): void · screenToCell(cam, view, sx, sy): {x,y} enteros
   art.ts      loadArt(): Promise<Art>   (Art se define y exporta ahí)
   entityArt.ts drawEntity(ctx, e: Entity, x, y, w, h, time): void  (caja de la entidad en px del dispositivo)
   render.ts   createRenderer(canvas: HTMLCanvasElement, art: Art): Renderer
   sound.ts    playSound(name: SoundName): void · unlockSound(): void
   input.ts    createInput(): Input
   history.ts  createHistory(): History
   storage.ts  listLevels(): (Level | null)[] (LEVEL.slots) · loadLevel(i): Level | null · saveLevel(i, l): void
               createLevel(name?): number (índice, o -1 si no hay lugar) · renameLevel(i, name) · deleteLevel(i)
               loadLook(): Look · saveLook(look: Look): void
   heroes.ts   HEROES: { id: HeroId; name: string }[] · defaultLook(id): Look · HeroColors {main, secondary, detail}
               heroFrame(id, frame, colors?): HTMLCanvasElement (se cachea)
               HeroFrame: idle|idle2|blink|walk1..walk4|run1..run6|jump|fall|skid|slide|hurt|win
               drawHeroIcon(canvas, id, colors?): void · heroPalette(id, colors?)   (un Look sirve como colors)
   editor.ts   attachEditor(canvas: HTMLCanvasElement, ctx: EditorContext): Editor
   game.ts     createGame(canvas: HTMLCanvasElement, options: GameOptions): Game
   components/videojuego/TouchControls.tsx   export function TouchControls({ input, dash? }: { input: Pick<Input, "set">; dash?: boolean })
*/
