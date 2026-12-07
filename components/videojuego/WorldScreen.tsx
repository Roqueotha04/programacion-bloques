"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { WORLDS } from "@/lib/videojuego/aventura";
import { STAR, levelOpen, loadProgress } from "@/lib/videojuego/progress";
import { BOSS_NAMES } from "@/lib/videojuego/pieces";
import styles from "./aventura.module.css";
import menu from "./menu.module.css";
import type { Screen } from "./nav";
import ui from "./videojuego.module.css";
import { WorldArt } from "./WorldArt";
import { WORLD_LEVELS, worldStars } from "./worldStars";

/* lugar de cada nodo (% del mapa): apaisado en dos filas, parado en zigzag */
const WIDE = [[11, 74], [31, 74], [50, 74], [69, 74], [87, 27], [66, 27], [45, 27], [18, 27]];
const TALL = [[28, 91], [72, 79], [28, 67], [72, 55], [28, 43], [72, 31], [28, 19], [64, 7]];
const line = (points: number[][]) => points.map((p) => p.join(",")).join(" ");
/* el camino da la vuelta por la derecha: del 4.º al 5.º */
const WIDE_PATH = [...WIDE.slice(0, 4), [87, 74], ...WIDE.slice(4)];

export function WorldScreen({ n, go, back }: { n: number; go: (s: Screen) => void; back: () => void }) {
  const [progress] = useState(loadProgress);
  const world = WORLDS.find((w) => w.n === n) ?? WORLDS[0];

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") back();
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
        <h2>{world.title}</h2>
        <span className={styles.total}>
          ★ {worldStars(progress, world.n)} / {WORLD_LEVELS * 3}
        </span>
      </header>
      <div className={styles.map} data-env={world.env}>
        <div className={styles.backdrop}>
          <WorldArt env={world.env} />
        </div>
        {[
          { cls: styles.wide, points: WIDE_PATH },
          { cls: styles.tall, points: TALL },
        ].map(({ cls, points }) => (
          <svg key={cls} className={`${styles.path} ${cls}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline points={line(points)} />
          </svg>
        ))}
        {Array.from({ length: WORLD_LEVELS }, (_, i) => {
          const id = `w${world.n}n${i + 1}`;
          const level = world.levels.find((l) => l.id === id);
          const open = !!level && levelOpen(progress, id);
          const mask = progress.stars[id] ?? 0;
          const boss = i === WORLD_LEVELS - 1;
          const name = level?.name ?? "Próximamente";
          return (
            <button
              key={id}
              type="button"
              className={boss ? `${styles.node} ${styles.boss}` : styles.node}
              style={{ "--x": `${WIDE[i][0]}%`, "--y": `${WIDE[i][1]}%`, "--tx": `${TALL[i][0]}%`, "--ty": `${TALL[i][1]}%` } as CSSProperties}
              data-done={mask & STAR.goal ? "" : undefined}
              disabled={!open}
              aria-label={`Nivel ${i + 1}${boss ? `, jefe ${BOSS_NAMES[world.boss]}` : ""}: ${name}${open ? "" : " (cerrado)"}`}
              onClick={() => go({ name: "game", source: id, play: true })}
            >
              <span className={styles.ball}>{open ? i + 1 : "🔒"}</span>
              <span className={styles.nodeStars} aria-hidden="true">
                {[STAR.goal, STAR.gems, STAR.unhurt].map((s) => (
                  <i key={s} data-on={mask & s ? "" : undefined}>
                    ★
                  </i>
                ))}
              </span>
              <span className={styles.nodeName}>{boss ? `Jefe: ${BOSS_NAMES[world.boss]}` : name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
