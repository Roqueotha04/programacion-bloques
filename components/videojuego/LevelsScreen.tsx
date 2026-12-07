"use client";

import { useState } from "react";
import { PIECES, pieceByChar } from "@/lib/videojuego/pieces";
import { createLevel, deleteLevel, listLevels, renameLevel } from "@/lib/videojuego/storage";
import type { Level } from "@/lib/videojuego/types";
import { ConfirmButton } from "./ConfirmButton";
import styles from "./menu.module.css";
import { NameField } from "./NameField";
import type { Screen } from "./nav";
import ui from "./videojuego.module.css";

/** vista chica de la zona donde está el inicio: un píxel por celda */
function Preview({ level }: { level: Level }) {
  const zone = level.zones.find((z) => z.rows.some((r) => r.includes(PIECES.start.ch))) ?? level.zones[0];
  return (
    <canvas
      className={styles.preview}
      width={zone.w}
      height={zone.h}
      aria-hidden="true"
      ref={(el) => {
        const g = el?.getContext("2d");
        if (!g) return;
        g.clearRect(0, 0, zone.w, zone.h);
        zone.rows.forEach((row, y) => {
          for (let x = 0; x < row.length; x++) {
            const p = pieceByChar(row[x]);
            if (!p) continue;
            g.fillStyle = p.tint;
            g.fillRect(x, y, 1, 1);
          }
        });
      }}
    />
  );
}

export function LevelsScreen({ go, back }: { go: (s: Screen) => void; back: () => void }) {
  const [levels, setLevels] = useState(listLevels);
  const refresh = () => setLevels(listLevels());
  const open = (source: number, play: boolean) => go({ name: "game", source, play });

  return (
    <div className={styles.screen}>
      <header className={styles.head}>
        <button type="button" className={ui.btn} onClick={back}>
          ← Volver
        </button>
        <h2>Mis niveles</h2>
      </header>
      <ul className={styles.slots}>
        {levels.map((level, i) => (
          <li key={i} className={styles.slot}>
            {level ? (
              <>
                <Preview level={level} />
                <NameField
                  name={level.name}
                  onRename={(name) => {
                    renameLevel(i, name);
                    refresh();
                  }}
                />
                <div className={styles.row}>
                  <button type="button" className={`${ui.btn} ${ui.go}`} onClick={() => open(i, true)}>
                    ▶ Jugar
                  </button>
                  <button type="button" className={ui.btn} onClick={() => open(i, false)}>
                    Editar
                  </button>
                  <ConfirmButton
                    label="Borrar"
                    confirm="¿Seguro?"
                    onConfirm={() => {
                      deleteLevel(i);
                      refresh();
                    }}
                  />
                </div>
              </>
            ) : (
              <button
                type="button"
                className={styles.create}
                onClick={() => {
                  const n = createLevel();
                  if (n >= 0) open(n, false);
                }}
              >
                <span aria-hidden="true">+</span>
                Crear nivel
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
