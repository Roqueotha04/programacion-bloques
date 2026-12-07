"use client";

import { useState } from "react";
import { POWERS } from "@/lib/videojuego/powers";
import { canBuy, freePoints, isProfe, loadProgress, saveProgress, togglePower } from "@/lib/videojuego/progress";
import type { PowerId } from "@/lib/videojuego/types";
import styles from "./powers.module.css";
import ui from "./videojuego.module.css";

const ALONE = "Funciona solo";
/* cómo se usa cada uno: [teclado, pantalla táctil] */
const HOW: Record<PowerId, [string, string]> = {
  doubleJump: ["Espacio otra vez en el aire", "Tocá saltar otra vez en el aire"],
  dash: ["X o J", "Botón de las dos flechas »"],
  wallJump: ["Espacio tocando una pared", "Saltar tocando una pared"],
  pound: ["↓ + Espacio en el aire", "Abajo y deslizá el dedo a saltar, en el aire"],
  glide: ["Dejá apretado Espacio al caer", "Dejá apretado saltar al caer"],
  speed1: [ALONE, ALONE],
  speed2: [ALONE, ALONE],
  jump1: [ALONE, ALONE],
  jump2: [ALONE, ALONE],
};

export function PowersPanel() {
  const [progress, setProgress] = useState(loadProgress);
  const profe = isProfe();
  const points = freePoints(progress);

  const toggle = (id: PowerId) => {
    const next = togglePower(progress, id);
    saveProgress(next);
    setProgress(next);
  };

  return (
    <div className={styles.panel}>
      <p className={styles.points}>
        Puntos libres: <b>{profe ? "∞" : points}</b>
      </p>
      <p className={styles.note}>Ganás 1 punto cada 8 estrellas. Devolver es gratis. Se usan en la Aventura y en tus niveles.</p>
      <ul className={styles.list}>
        {POWERS.map((p) => {
          const owned = progress.powers.includes(p.id);
          const needs = POWERS.find((x) => x.id === p.needs);
          const missing = !!needs && !progress.powers.includes(needs.id);
          const [keys, touch] = HOW[p.id];
          return (
            <li key={p.id} className={styles.power} data-owned={owned ? "" : undefined}>
              <div className={styles.head}>
                <strong>{p.name}</strong>
                <span>
                  {p.cost} {p.cost === 1 ? "punto" : "puntos"}
                </span>
              </div>
              <p>{p.id === "dash" ? "Un envión rápido" : p.text}</p>
              {keys === ALONE ? (
                <p className={styles.how}>{ALONE}</p>
              ) : (
                <dl className={styles.how}>
                  <dt>Teclado</dt>
                  <dd>{keys}</dd>
                  <dt>Táctil</dt>
                  <dd>{touch}</dd>
                </dl>
              )}
              <button type="button" className={owned ? ui.btn : `${ui.btn} ${ui.go}`} disabled={!owned && !canBuy(progress, p.id)} onClick={() => toggle(p.id)}>
                {owned ? "✓ Tuyo · Devolver" : missing ? `Primero: ${needs.name}` : p.cost > points ? "No te alcanzan los puntos" : "Comprar"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
