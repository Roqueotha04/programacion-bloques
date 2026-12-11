"use client";

import { useSyncExternalStore } from "react";
import { MAX_STARS, loadProgress, totalStars } from "@/lib/videojuego/progress";
import { HeroSprite } from "./HeroSprite";
import styles from "./menu.module.css";
import type { Screen } from "./nav";

/* letras de 5x5 para el título */
const FONT: Record<string, string> = {
  M: "10001 11011 10101 10001 10001",
  I: "11111 00100 00100 00100 11111",
  V: "10001 10001 10001 01010 00100",
  D: "11110 10001 10001 10001 11110",
  E: "11111 10000 11110 10000 11111",
  O: "01110 10001 10001 10001 01110",
  J: "00111 00010 00010 10010 01100",
  U: "10001 10001 10001 10001 01110",
  G: "01111 10000 10011 10001 01110",
};

function PixelWord({ word }: { word: string }) {
  const width = word.length * 6 - 1;
  return (
    <svg className={styles.word} viewBox={`0 0 ${width} 5`} aria-hidden="true">
      {[...word].flatMap((c, i) =>
        FONT[c].split(" ").flatMap((row, y) => [...row].map((on, x) => (on === "1" ? <rect key={`${i}-${x}-${y}`} x={i * 6 + x} y={y} width="0.92" height="0.92" /> : null))),
      )}
    </svg>
  );
}

const noSubscribe = () => () => {};
const stars = () => totalStars(loadProgress());

export function Menu({ go }: { go: (s: Screen) => void }) {
  /* el menú sale ya del servidor, donde no hay progreso */
  const total = useSyncExternalStore(noSubscribe, stars, () => 0);
  return (
    <div className={styles.screen}>
      <h1 className={styles.title} aria-label="Mi videojuego">
        <PixelWord word="MI" />
        <PixelWord word="VIDEOJUEGO" />
      </h1>
      <div className={styles.stand}>
        <HeroSprite className={styles.sprite} />
      </div>
      <nav className={styles.cards}>
        <button type="button" className={styles.card} onClick={() => go({ name: "aventura" })}>
          <strong>Aventura</strong>
          <span>
            ★ {total} / {MAX_STARS}
          </span>
        </button>
        <button type="button" className={styles.card} onClick={() => go({ name: "levels" })}>
          <strong>Mis niveles</strong>
          <span>Armá y jugá los tuyos</span>
        </button>
        <button type="button" className={styles.card} onClick={() => go({ name: "hero" })}>
          <strong>Mi personaje</strong>
          <span>Héroe, colores y poderes</span>
        </button>
        <button type="button" className={styles.card} onClick={() => go({ name: "game", source: "pista", play: true })}>
          <strong>Pista de pruebas</strong>
          <span>Probá los movimientos</span>
        </button>
      </nav>
    </div>
  );
}
