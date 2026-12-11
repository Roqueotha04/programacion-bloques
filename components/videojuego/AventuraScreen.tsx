"use client";

import { useEffect, useRef, useState } from "react";
import { WORLDS } from "@/lib/videojuego/aventura";
import { MAX_STARS, loadProgress, totalStars } from "@/lib/videojuego/progress";
import styles from "./aventura.module.css";
import menu from "./menu.module.css";
import type { Screen } from "./nav";
import ui from "./videojuego.module.css";
import { WorldArt } from "./WorldArt";
import { WORLD_LEVELS, worldStars } from "./worldStars";

/** deslizar menos que esto (px) es un toque */
const SWIPE = 40;
/* el carrusel queda en el último mundo visto */
let shown = 0;

export function AventuraScreen({ go, back }: { go: (s: Screen) => void; back: () => void }) {
  const [i, setI] = useState(shown);
  const [progress] = useState(loadProgress);
  const start = useRef<number | null>(null);
  const swiped = useRef(false);
  const world = WORLDS[i];

  const show = (n: number) => {
    shown = (n + WORLDS.length) % WORLDS.length;
    setI(shown);
  };
  const open = () => go({ name: "world", n: WORLDS[shown].n });

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") show(shown - 1);
      else if (e.key === "ArrowRight") show(shown + 1);
      else if (e.key === "Escape") back();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [back]);

  return (
    <div className={menu.screen}>
      <header className={menu.head}>
        <button type="button" className={ui.btn} onClick={back}>
          ← Volver
        </button>
        <h2>Aventura</h2>
        <span className={styles.total} aria-label={`Estrellas: ${totalStars(progress)} de ${MAX_STARS}`}>
          ★ {totalStars(progress)} / {MAX_STARS}
        </span>
      </header>
      <div
        className={styles.carousel}
        onPointerDown={(e) => {
          start.current = e.clientX;
          swiped.current = false;
        }}
        onPointerUp={(e) => {
          const d = start.current === null ? 0 : e.clientX - start.current;
          start.current = null;
          if (Math.abs(d) < SWIPE) return;
          swiped.current = true;
          show(shown + (d < 0 ? 1 : -1));
        }}
      >
        <button type="button" className={styles.arrow} aria-label="Mundo anterior" onClick={() => show(i - 1)}>
          ‹
        </button>
        <article className={styles.worldCard} data-env={world.env}>
          <button type="button" className={styles.art} aria-label={`Abrir ${world.title}`} onClick={() => !swiped.current && open()}>
            <WorldArt env={world.env} />
            <span className={styles.number}>Mundo {world.n}</span>
          </button>
          <h3 className={styles.worldName}>{world.title}</h3>
          <p className={styles.sub}>{world.subtitle}</p>
          <p className={styles.worldStars}>
            ★ {worldStars(progress, world.n)} / {WORLD_LEVELS * 3}
          </p>
          <button type="button" className={`${ui.btn} ${ui.go} ${styles.playWorld}`} onClick={open}>
            Jugar
          </button>
        </article>
        <button type="button" className={styles.arrow} aria-label="Mundo siguiente" onClick={() => show(i + 1)}>
          ›
        </button>
      </div>
      <div className={styles.dots}>
        {WORLDS.map((w, n) => (
          <button key={w.n} type="button" className={styles.dot} aria-label={`Mundo ${w.n}: ${w.title}`} aria-pressed={n === i} onClick={() => show(n)} />
        ))}
      </div>
    </div>
  );
}
