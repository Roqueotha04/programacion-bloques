"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createGame } from "@/lib/videojuego/game";
import { defaultLook } from "@/lib/videojuego/heroes";
import type { Game, Snapshot, Source, Warning } from "@/lib/videojuego/types";
import { AventuraTip, AventuraWin } from "./AventuraPlay";
import { DistrictPicker } from "./DistrictPicker";
import { Palette } from "./Drawer";
import { EditorTop, MorePanel } from "./EditorBars";
import { MapOverlay } from "./MapOverlay";
import { Hud } from "./Hud";
import type { Screen } from "./nav";
import { ToolIcon } from "./ToolIcon";
import { TouchControls } from "./TouchControls";
import ui from "./videojuego.module.css";

const LOADING: Snapshot = {
  mode: "edit",
  editable: true,
  tool: "ground",
  recent: [],
  canUndo: false,
  canRedo: false,
  revision: 0,
  name: "",
  zone: 0,
  zones: [],
  warnings: [],
  status: "play",
  hearts: 0,
  maxHearts: 0,
  startHearts: 0,
  coins: 0,
  totalCoins: 0,
  gems: 0,
  totalGems: 0,
  keys: [],
  look: defaultLook("explorer"),
  ready: false,
  tip: "",
  powers: [],
  infinite: false,
  damaged: false,
  boss: null,
  result: null,
};
const noSubscribe = () => () => {};
const loading = () => LOADING;

export function GameScreen({ source, play, back, replace }: { source: Source; play: boolean; back: () => void; replace: (s: Screen) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [game, setGame] = useState<Game | null>(null);
  const pista = source === "pista";
  /* la pista y la Aventura no tienen editor */
  const own = typeof source === "number";
  const aventura = !own && !pista;

  useEffect(() => {
    const g = createGame(canvasRef.current!, { source, startMode: play ? "play" : "edit" });
    setGame(g);
    return () => g.destroy();
  }, [source, play]);

  /* sin editor, Escape sale */
  useEffect(() => {
    if (own) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.repeat) back();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [own, back]);

  const snap = useSyncExternalStore(game?.subscribe ?? noSubscribe, game?.getSnapshot ?? loading, loading);
  /* mientras carga, la pantalla ya tiene la forma que va a tener (sin parpadeo del editor) */
  const playing = snap.ready ? snap.mode === "play" : !own || play;

  const [more, setMore] = useState(false);
  const closeMore = useCallback(() => setMore(false), []);
  /* por qué no se pudo jugar; se borra solo al cambiar el nivel */
  const [stopped, setStopped] = useState<{ warning: Warning; revision: number } | null>(null);
  const problem = stopped?.revision === snap.revision ? stopped.warning : null;

  useEffect(() => {
    if (!stopped) return;
    const t = setTimeout(() => setStopped(null), 8000);
    return () => clearTimeout(t);
  }, [stopped]);

  function playAnyway() {
    setStopped(null);
    setMore(false);
    game?.setMode("play");
  }

  /** con un problema, en vez de jugar se avisa y la cámara va al lugar */
  function tryPlay() {
    const warning = snap.warnings[0];
    if (!warning) return playAnyway();
    setMore(false);
    if (warning.at) {
      game?.setZone(warning.at.zone);
      game?.panTo(warning.at.x + 0.5, warning.at.y + 0.5);
    }
    setStopped({ warning, revision: snap.revision });
  }

  /* al jugar el editor solo se esconde: así no pierde la fila de piezas abierta */
  return (
    <div className={ui.game}>
      {own && (
        <div className={ui.contents} hidden={playing}>
          <EditorTop game={game} snap={snap} back={back} play={tryPlay} more={more} toggleMore={() => setMore(!more)} />
        </div>
      )}
      <div className={ui.middle}>
        <div className={ui.column}>
          <div className={ui.stage}>
            <canvas ref={canvasRef} className={ui.canvas} />
            {!snap.ready && <p className={ui.loading}>Cargando…</p>}
            {own && (
              <div className={ui.contents} hidden={playing}>
                <MapOverlay game={game} snap={snap} problem={problem} playAnyway={playAnyway} />
                {more && !playing && <MorePanel game={game} snap={snap} close={closeMore} />}
              </div>
            )}
          </div>
          {own && (
            <div className={ui.contents} hidden={playing}>
              <Palette game={game} snap={snap} />
            </div>
          )}
        </div>
      </div>
      {playing && (
        <>
          <button type="button" className={`${ui.btn} ${ui.stop}`} onClick={() => (own ? game?.setMode("edit") : back())}>
            {own ? "■ Parar" : "← Salir"}
          </button>
          <Hud snap={snap} aventura={aventura} />
          {pista && game && snap.ready && <DistrictPicker game={game} snap={snap} />}
          {aventura && snap.ready && snap.tip && <AventuraTip source={source} tip={snap.tip} />}
          {game && <TouchControls input={game.input} dash={snap.powers.includes("dash")} />}
        </>
      )}
      {playing && snap.status === "won" && game && snap.result && (
        <AventuraWin source={source} result={snap.result} game={game} gems={snap.gems} totalGems={snap.totalGems} back={back} replace={replace} />
      )}
      {playing && snap.status === "won" && game && !snap.result && (
        <div className={ui.won} role="dialog" aria-label="¡Llegaste!">
          <div className={ui.dialog}>
            <h2>¡Llegaste!</h2>
            {snap.totalCoins > 0 && (
              <p className={ui.score}>
                <ToolIcon tool="coin" /> Monedas: {snap.coins} / {snap.totalCoins}
              </p>
            )}
            {snap.totalGems > 0 && (
              <p className={ui.score}>
                <ToolIcon tool="gem" /> Gemas: {snap.gems} / {snap.totalGems}
              </p>
            )}
            <button type="button" className={`${ui.btn} ${ui.go}`} onClick={() => game.setMode("play")}>
              Jugar otra vez
            </button>
            {own && (
              <button type="button" className={ui.btn} onClick={() => game.setMode("edit")}>
                Ir al editor
              </button>
            )}
            <button type="button" className={ui.btn} onClick={back}>
              {pista ? "Salir al menú" : "Salir del nivel"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
