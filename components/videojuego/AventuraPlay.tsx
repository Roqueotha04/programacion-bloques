"use client";

/* Lo propio de jugar un nivel de la Aventura: el consejo al empezar y la ventana al ganar. */
import { useState } from "react";
import { findLevel, nextId } from "@/lib/videojuego/aventura";
import { HEROES, defaultLook } from "@/lib/videojuego/heroes";
import { STAR } from "@/lib/videojuego/progress";
import type { Game, Result, Source } from "@/lib/videojuego/types";
import { HeroSprite } from "./HeroSprite";
import type { Screen } from "./nav";
import styles from "./play.module.css";
import ui from "./videojuego.module.css";

/** aparece al empezar y se va solo */
export function AventuraTip({ source, tip }: { source: Source; tip: string }) {
  return (
    <div className={styles.tip} role="status">
      <strong>{findLevel(String(source))?.name}</strong>
      <span>{tip}</span>
    </div>
  );
}

interface WinProps {
  source: Source;
  result: Result;
  game: Game;
  gems: number;
  totalGems: number;
  back: () => void;
  replace: (s: Screen) => void;
}

export function AventuraWin({ source, result, game, gems, totalGems, back, replace }: WinProps) {
  /* personajes ganados que falta festejar */
  const [news, setNews] = useState(result.unlocked);
  const next = nextId(String(source));
  const boss = String(source).endsWith("n8");
  const hero = news[0];

  if (hero) {
    const name = HEROES.find((h) => h.id === hero)!.name;
    const done = () => setNews(news.slice(1));
    return (
      <div className={ui.won} role="dialog" aria-label="¡Nuevo personaje!">
        <div className={ui.dialog}>
          <h2>¡Nuevo personaje!</h2>
          <div className={styles.reveal}>
            <i aria-hidden="true" />
            <HeroSprite look={defaultLook(hero)} className={styles.newHero} />
          </div>
          <p className={ui.score}>{name}</p>
          <button
            type="button"
            className={`${ui.btn} ${ui.go}`}
            onClick={() => {
              game.setHero(hero);
              done();
            }}
          >
            Usarlo
          </button>
          <button type="button" className={ui.btn} onClick={done}>
            Seguir con el mío
          </button>
        </div>
      </div>
    );
  }

  const goals = [
    { bit: STAR.goal, text: "Llegar a la meta" },
    { bit: STAR.gems, text: `Juntar las gemas (${gems}/${totalGems})` },
    { bit: STAR.unhurt, text: "No perder ningún corazón" },
  ];
  return (
    <div className={ui.won} role="dialog" aria-label="¡Llegaste!">
      <div className={ui.dialog}>
        <h2>{boss ? "¡Jefe vencido!" : "¡Llegaste!"}</h2>
        <ul className={styles.goals}>
          {goals.map((g, i) => {
            const now = !!(result.stars & g.bit);
            const before = !now && !!(result.best & g.bit);
            return (
              <li key={g.bit} data-on={now ? "" : before ? "before" : undefined}>
                <b aria-hidden="true" style={{ animationDelay: `${i * 0.25}s` }}>
                  {now || before ? "★" : "☆"}
                </b>
                <span>
                  {g.text}
                  {before && <small>Ya la tenías</small>}
                  {!now && !before && <small>Te falta</small>}
                </span>
              </li>
            );
          })}
        </ul>
        {next && (
          <button type="button" className={`${ui.btn} ${ui.go}`} onClick={() => replace({ name: "game", source: next, play: true })}>
            Siguiente nivel →
          </button>
        )}
        <button type="button" className={next ? ui.btn : `${ui.btn} ${ui.go}`} onClick={() => game.setMode("play")}>
          Otra vez
        </button>
        <button type="button" className={ui.btn} onClick={back}>
          Mapa
        </button>
      </div>
    </div>
  );
}
