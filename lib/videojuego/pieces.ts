import type { BossKind, Category, EntityKind, Piece, PieceId } from "./types";

export const EMPTY = ".";

export const CATEGORIES: { id: Category; name: string }[] = [
  { id: "terreno", name: "Terreno" },
  { id: "peligros", name: "Peligros" },
  { id: "objetos", name: "Objetos" },
  { id: "enemigos", name: "Enemigos" },
  { id: "especiales", name: "Especiales" },
  { id: "adornos", name: "Adornos" },
];

type Extra = Partial<Omit<Piece, "id" | "ch" | "name" | "category" | "tint">>;

const piece = (id: PieceId, ch: string, name: string, category: Category, tint: string, extra: Extra = {}): Piece => ({
  id, ch, name, category, tint, solid: false, ...extra,
});

/* Para sumar una pieza: una entrada acá, su dibujo en art.ts / render.ts y, si hace algo, su efecto en physics.ts.
   El orden es el del selector. */
export const PIECE_LIST: Piece[] = [
  piece("ground", "#", "Suelo", "terreno", "#3f8f5f", { solid: true }),
  piece("rock", "O", "Bloque", "terreno", "#7b86a8", { solid: true }),
  piece("platform", "=", "Plataforma", "terreno", "#c99a5b", { oneWay: true }),
  piece("ice", "I", "Hielo", "terreno", "#a8e8ff", { solid: true, surface: "ice" }),
  piece("mud", "M", "Barro", "terreno", "#7a5230", { solid: true, surface: "mud" }),
  piece("conveyorL", "<", "Cinta izquierda", "terreno", "#5a6070", { solid: true, surface: "left" }),
  piece("conveyorR", ">", "Cinta derecha", "terreno", "#6a7080", { solid: true, surface: "right" }),
  piece("fan", "F", "Ventilador", "terreno", "#8fd6d0", { solid: true, fan: true }),
  piece("movingH", "h", "Plataforma que va y viene", "terreno", "#ffb347", { entity: "movingH" }),
  piece("movingV", "u", "Ascensor", "terreno", "#ffcf70", { entity: "movingV" }),
  piece("spikes", "^", "Pinchos", "peligros", "#d8dde8", { touch: "hurt" }),
  piece("lava", "L", "Lava", "peligros", "#ff6a1f", { touch: "lava" }),
  piece("sawH", "s", "Sierra horizontal", "peligros", "#c9d2e8", { entity: "sawH" }),
  piece("sawV", "z", "Sierra vertical", "peligros", "#aab6d8", { entity: "sawV" }),
  piece("laser", "Z", "Láser", "peligros", "#ff2e6a", { solid: true, entity: "laser" }),
  piece("cannonL", "K", "Cañón izquierdo", "peligros", "#59607a", { solid: true, entity: "cannonL" }),
  piece("cannonR", "k", "Cañón derecho", "peligros", "#6a728e", { solid: true, entity: "cannonR" }),
  piece("spring", "T", "Resorte", "objetos", "#ff5a62", { touch: "spring" }),
  piece("coin", "$", "Moneda", "objetos", "#ffd23f", { touch: "coin" }),
  piece("gem", "*", "Gema", "objetos", "#e05cff", { touch: "gem" }),
  piece("life", "+", "Vida extra", "objetos", "#ff7aa8", { touch: "life" }),
  piece("keyRed", "r", "Llave roja", "objetos", "#ff4d4d", { touch: "key", key: "red" }),
  piece("keyBlue", "b", "Llave azul", "objetos", "#4d7dff", { touch: "key", key: "blue" }),
  piece("keyYellow", "y", "Llave amarilla", "objetos", "#ffe04d", { touch: "key", key: "yellow" }),
  piece("doorRed", "R", "Puerta roja", "objetos", "#b32f2f", { solid: true, door: "red" }),
  piece("doorBlue", "B", "Puerta azul", "objetos", "#2f4fb3", { solid: true, door: "blue" }),
  piece("doorYellow", "Y", "Puerta amarilla", "objetos", "#b3992f", { solid: true, door: "yellow" }),
  piece("walker", "w", "Caminante", "enemigos", "#ff7a45", { entity: "walker" }),
  piece("flyer", "v", "Volador", "enemigos", "#b06bff", { entity: "flyer" }),
  piece("jumper", "j", "Saltarín", "enemigos", "#6be08a", { entity: "jumper" }),
  piece("bossDrone", "5", "Dron guardián", "enemigos", "#ff3d6e", { entity: "drone", builtinOnly: true, max: 1 }),
  piece("bossGolem", "6", "Gólem de cristal", "enemigos", "#5ad0e0", { entity: "golem", builtinOnly: true, max: 1 }),
  piece("bossYeti", "7", "Yeti", "enemigos", "#e8f4ff", { entity: "yeti", builtinOnly: true, max: 1 }),
  piece("bossOctopus", "8", "Pulpo orbital", "enemigos", "#d75cff", { entity: "octopus", builtinOnly: true, max: 1 }),
  piece("bossCore", "9", "Máquina central", "enemigos", "#ffb02e", { entity: "core", builtinOnly: true, max: 1 }),
  piece("start", "S", "Inicio", "especiales", "#2fe6b0", { unique: true, max: 1 }),
  piece("goal", "G", "Meta", "especiales", "#ffe680", { unique: true, max: 1, touch: "goal" }),
  piece("checkpoint", "C", "Bandera", "especiales", "#57e1ff", { touch: "checkpoint" }),
  piece("portalCyan", "1", "Portal celeste", "especiales", "#2ee6ff", { max: 2, touch: "portal" }),
  piece("portalOrange", "2", "Portal naranja", "especiales", "#ff9a2e", { max: 2, touch: "portal" }),
  piece("portalGreen", "3", "Portal verde", "especiales", "#4dff6a", { max: 2, touch: "portal" }),
  piece("portalViolet", "4", "Portal violeta", "especiales", "#a56bff", { max: 2, touch: "portal" }),
  piece("button", "o", "Botón", "especiales", "#ff4dd8", { touch: "switch" }),
  piece("blockOn", "X", "Bloque encendido", "especiales", "#d04dff", { gate: "on" }),
  piece("blockOff", "x", "Bloque apagado", "especiales", "#6a3d80", { gate: "off" }),
  piece("plant", "p", "Planta", "adornos", "#58c46b"),
  piece("lamp", "l", "Farol", "adornos", "#fff2a8"),
  piece("antenna", "a", "Antena", "adornos", "#c0c8d8"),
  piece("crystal", "c", "Cristal", "adornos", "#9ad8ff"),
];

export const PIECES = Object.fromEntries(PIECE_LIST.map((p) => [p.id, p])) as Record<PieceId, Piece>;

const BY_CHAR = new Map(PIECE_LIST.map((p) => [p.ch, p]));

export const pieceByChar = (ch: string): Piece | undefined => BY_CHAR.get(ch);

/** ¿frena ahora? (los bloques de interruptor dependen del botón) */
export const blocks = (p: Piece | undefined, switched: boolean): boolean => !!p && (p.solid || (!!p.gate && (p.gate === "on") !== switched));

export const BOSS_NAMES: Record<BossKind, string> = {
  drone: "Dron guardián", golem: "Gólem de cristal", yeti: "Yeti", octopus: "Pulpo orbital", core: "Máquina central",
};

export const isBoss = (kind: EntityKind): kind is BossKind => kind in BOSS_NAMES;
