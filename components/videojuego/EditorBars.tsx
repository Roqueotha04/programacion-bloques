"use client";

import { useEffect, useState } from "react";
import { LEVEL } from "@/lib/videojuego/config";
import { PIECES } from "@/lib/videojuego/pieces";
import type { EditResult, Env, Game, Snapshot } from "@/lib/videojuego/types";
import { ConfirmButton } from "./ConfirmButton";
import { Minimap } from "./Minimap";
import { NameField } from "./NameField";
import styles from "./editor.module.css";
import ui from "./videojuego.module.css";

const ENVS: { id: Env; name: string }[] = [
  { id: "city", name: "Ciudad" },
  { id: "cave", name: "Cueva" },
  { id: "ice", name: "Glaciar" },
  { id: "space", name: "Espacio" },
  { id: "ultra", name: "Núcleo" },
];

type Props = { game: Game | null; snap: Snapshot };

export function EditorTop({ game, snap, back, play, more, toggleMore }: Props & { back: () => void; play: () => void; more: boolean; toggleMore: () => void }) {
  return (
    <header className={styles.top}>
      <button type="button" className={ui.btn} aria-label="Volver" onClick={back}>
        ←<span className={styles.wide}> Volver</span>
      </button>
      <NameField name={snap.name} disabled={!snap.ready} onRename={(name) => game?.setName(name)} />
      <button type="button" className={ui.btn} aria-expanded={more} aria-pressed={more} disabled={!snap.ready} onClick={toggleMore}>
        Más{snap.zones.length > 1 && ` · Zona ${snap.zone + 1}`}
      </button>
      <button type="button" className={`${ui.btn} ${ui.go} ${styles.play}`} disabled={!snap.ready} onClick={play}>
        ▶ JUGAR
      </button>
    </header>
  );
}

/** −  valor  + */
function Stepper({ label, value, less, moreOf }: { label: string; value: number; less: (() => void) | null; moreOf: (() => void) | null }) {
  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <span>{label}</span>
      <button type="button" className={ui.btn} aria-label={`${label}: menos`} disabled={!less} onClick={() => less?.()}>
        −
      </button>
      <b>{value}</b>
      <button type="button" className={ui.btn} aria-label={`${label}: más`} disabled={!moreOf} onClick={() => moreOf?.()}>
        +
      </button>
    </div>
  );
}

/** panel para los que quieren más: zonas, fondo, mapa, corazones, tamaño, rehacer y empezar de nuevo */
export function MorePanel({ game, snap, close }: Props & { close: () => void }) {
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");
  const zone = snap.zones[snap.zone];

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [close]);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(""), 3500);
    return () => clearTimeout(t);
  }, [message]);

  function check(result: EditResult | undefined) {
    if (!result || result.ok || !result.blocked.length) return;
    setMessage(`No se puede: se perdería ${result.blocked.map((id) => PIECES[id].name.toLowerCase()).join(" y ")}. Movelo primero.`);
  }

  return (
    <aside className={styles.panel} aria-label="Más opciones">
      <button type="button" className={`${ui.btn} ${ui.go}`} onClick={close}>
        ✓ Listo
      </button>
      {message && (
        <p className={styles.refused} role="status">
          {message}
        </p>
      )}

      <h3>Zonas</h3>
      <div className={styles.choices}>
        {snap.zones.map((_, i) => (
          <button key={i} type="button" className={ui.btn} aria-pressed={i === snap.zone} onClick={() => game?.setZone(i)}>
            Zona {i + 1}
          </button>
        ))}
        {snap.zones.length < LEVEL.maxZones && (
          <button type="button" className={ui.btn} aria-expanded={adding} onClick={() => setAdding(!adding)}>
            + Zona
          </button>
        )}
        {snap.zones.length > 1 && <ConfirmButton key={snap.zone} label="Quitar esta zona" confirm="¿Quitar?" onConfirm={() => check(game?.removeZone(snap.zone))} />}
      </div>
      {adding && (
        <div className={styles.choices}>
          <span>¿Cómo es la nueva?</span>
          {ENVS.map((e) => (
            <button
              key={e.id}
              type="button"
              className={`${ui.btn} ${ui.go}`}
              onClick={() => {
                game?.addZone(e.id);
                setAdding(false);
              }}
            >
              {e.name}
            </button>
          ))}
        </div>
      )}

      <h3>Fondo</h3>
      <div className={styles.choices}>
        {ENVS.map((e) => (
          <button key={e.id} type="button" className={ui.btn} aria-pressed={zone?.env === e.id} onClick={() => game?.setEnv(e.id)}>
            {e.name}
          </button>
        ))}
      </div>

      <h3>Mapa entero</h3>
      <Minimap game={game} snap={snap} />

      <h3>Medidas</h3>
      {zone && (
        <>
          <Stepper label="Largo" value={zone.w} less={zone.w > LEVEL.minW ? () => check(game?.setLength(zone.w - LEVEL.segment)) : null} moreOf={zone.w < LEVEL.maxW ? () => check(game?.setLength(zone.w + LEVEL.segment)) : null} />
          <Stepper label="Alto" value={zone.h} less={zone.h > LEVEL.height ? () => check(game?.setZoneHeight(zone.h - LEVEL.hStep)) : null} moreOf={zone.h < LEVEL.maxH ? () => check(game?.setZoneHeight(zone.h + LEVEL.hStep)) : null} />
        </>
      )}
      <Stepper label="Corazones" value={snap.startHearts} less={snap.startHearts > 1 ? () => game?.setHearts(snap.startHearts - 1) : null} moreOf={snap.startHearts < LEVEL.maxHearts ? () => game?.setHearts(snap.startHearts + 1) : null} />

      <h3>Cambios</h3>
      <div className={styles.choices}>
        <button type="button" className={ui.btn} title="Rehacer (Ctrl+Y)" disabled={!snap.canRedo} onClick={() => game?.redo()}>
          ↷ Rehacer
        </button>
        <ConfirmButton label="Empezar de nuevo" confirm="¿Borrar todo?" onConfirm={() => game?.resetLevel()} />
      </div>
    </aside>
  );
}
