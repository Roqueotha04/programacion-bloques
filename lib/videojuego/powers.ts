/* Poderes de la Aventura: se compran con puntos. Su efecto está en physics.ts (velocidad y salto, en applyPowers). */
import type { PowerId, Tuning } from "./types";

export const POWERS: { id: PowerId; name: string; text: string; cost: number; needs?: PowerId }[] = [
  { id: "doubleJump", name: "Doble salto", text: "Saltá otra vez en el aire", cost: 3 },
  { id: "dash", name: "Dash", text: "Tecla X o J: un envión rápido", cost: 2 },
  { id: "wallJump", name: "Salto de pared", text: "Saltá apoyado en una pared", cost: 2 },
  { id: "pound", name: "Golpe", text: "Abajo + salto en el aire", cost: 2 },
  { id: "glide", name: "Planear", text: "Dejá apretado el salto al caer", cost: 1 },
  { id: "speed1", name: "Velocidad", text: "Corrés más rápido", cost: 1 },
  { id: "speed2", name: "Velocidad II", text: "Todavía más rápido", cost: 1, needs: "speed1" },
  { id: "jump1", name: "Salto", text: "Saltás más alto", cost: 1 },
  { id: "jump2", name: "Salto II", text: "Todavía más alto", cost: 1, needs: "jump1" },
];

export const ALL_POWERS: PowerId[] = POWERS.map((p) => p.id);

const SPEED = 0.12;
const JUMP = 0.15;

export function applyPowers(t: Tuning, powers: readonly PowerId[]): Tuning {
  const level = (a: PowerId, b: PowerId) => (powers.includes(a) ? 1 : 0) + (powers.includes(b) ? 1 : 0);
  const speed = 1 + SPEED * level("speed1", "speed2");
  const jump = 1 + JUMP * level("jump1", "jump2");
  return {
    ...t,
    walkSpeed: t.walkSpeed * speed,
    sprintSpeed: t.sprintSpeed * speed,
    jumpHeight: t.jumpHeight * jump,
    sprintJumpHeight: t.sprintJumpHeight * jump,
  };
}
