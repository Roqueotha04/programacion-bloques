"use client";

import { useCallback, useEffect, useState } from "react";
import { loadLevel } from "@/lib/videojuego/storage";
import { AventuraScreen } from "./AventuraScreen";
import { GameScreen } from "./GameScreen";
import { HeroScreen } from "./HeroScreen";
import { LevelsScreen } from "./LevelsScreen";
import { Menu } from "./Menu";
import type { Screen } from "./nav";
import styles from "./videojuego.module.css";
import { WorldScreen } from "./WorldScreen";

/** lo que se guarda en history.state.vj; d = cuántos pasos propios hay atrás */
type Entry = { screen: Screen; d: number };

const MENU: Screen = { name: "menu" };
const entry = (): Entry | undefined => window.history.state?.vj;
/* se copia history.state: Next recarga si un popstate trae un estado sin sus marcas */
const state = (vj: Entry) => ({ ...window.history.state, vj });

export function VideojuegoApp() {
  const [screen, setScreen] = useState<Screen>(MENU);

  useEffect(() => {
    window.history.replaceState(state({ screen: MENU, d: 0 }), "");
    const pop = () => {
      const next = entry()?.screen ?? MENU;
      /* un nivel borrado no se vuelve a crear con las flechas del navegador */
      const gone = next.name === "game" && typeof next.source === "number" && !loadLevel(next.source);
      setScreen(gone ? { name: "levels" } : next);
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);

  const go = useCallback((next: Screen) => {
    window.history.pushState(state({ screen: next, d: (entry()?.d ?? 0) + 1 }), "");
    setScreen(next);
  }, []);

  /* «Siguiente nivel»: atrás vuelve al mapa, no al nivel anterior */
  const replace = useCallback((next: Screen) => {
    window.history.replaceState(state({ screen: next, d: entry()?.d ?? 0 }), "");
    setScreen(next);
  }, []);

  const back = useCallback(() => {
    if (entry()?.d) window.history.back();
    else setScreen(MENU);
  }, []);

  return (
    <main className={styles.root} onContextMenu={(e) => e.preventDefault()}>
      {screen.name === "menu" && <Menu go={go} />}
      {screen.name === "aventura" && <AventuraScreen go={go} back={back} />}
      {screen.name === "world" && <WorldScreen n={screen.n} go={go} back={back} />}
      {screen.name === "levels" && <LevelsScreen go={go} back={back} />}
      {screen.name === "hero" && <HeroScreen back={back} />}
      {screen.name === "game" && <GameScreen key={String(screen.source)} source={screen.source} play={screen.play} back={back} replace={replace} />}
    </main>
  );
}
