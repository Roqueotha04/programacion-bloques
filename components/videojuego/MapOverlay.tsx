"use client";

import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { CAMERA, LEVEL } from "@/lib/videojuego/config";
import { PIECES } from "@/lib/videojuego/pieces";
import type { Game, Snapshot, Warning } from "@/lib/videojuego/types";
import styles from "./editor.module.css";

/** celdas que mueve un toque a una flecha, y espera antes de seguir moviendo */
const TAP = 4;
const HOLD_MS = 250;
const SPEED = 18;

type Dir = "left" | "right" | "up" | "down";
const ARROWS: { dir: Dir; x: number; y: number; icon: string; label: string }[] = [
  { dir: "left", x: -1, y: 0, icon: "◀", label: "Ir a la izquierda" },
  { dir: "right", x: 1, y: 0, icon: "▶", label: "Ir a la derecha" },
  { dir: "up", x: 0, y: -1, icon: "▲", label: "Subir" },
  { dir: "down", x: 0, y: 1, icon: "▼", label: "Bajar" },
];

/** una frase para el problema del nivel */
export function friendly(w: Warning): string {
  if (w.code === "portal") return `El ${w.text.split(":")[0].toLowerCase()} está solo: poné otro igual.`;
  if (w.code === "door") {
    const door = w.text.replace(" sin llave", "").toLowerCase();
    return `La ${door} no se abre: poné la ${door.replace("puerta", "llave")}.`;
  }
  return `${w.text}: ponelo en el mapa.`;
}

/** consejo de una línea según la pieza elegida */
function hint(snap: Snapshot): string {
  const { tool } = snap;
  if (tool === "erase" || tool === "pan") return "";
  const p = PIECES[tool];
  if (p.touch === "portal")
    return snap.warnings.some((w) => w.code === "portal" && w.text.startsWith(p.name))
      ? `Falta el otro ${p.name.toLowerCase()}.`
      : "Poné dos iguales: entrás por uno y salís por el otro.";
  if (p.unique) return `Tocá el mapa para mover ${tool === "start" ? "el inicio" : "la meta"}.`;
  return "";
}

type Props = {
  game: Game | null;
  snap: Snapshot;
  /** problema que impidió jugar */
  problem: Warning | null;
  playAnyway: () => void;
};

/** encima del mapa: flechas para moverse, «+» para agrandar, consejo y problema */
export function MapOverlay({ game, snap, problem, playAnyway }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const timers = useRef<{ wait?: number; run?: number }>({});
  const zone = snap.zones[snap.zone];
  const editing = snap.ready && snap.mode === "edit";
  const at = problem?.at?.zone === snap.zone ? problem.at : null;
  const ax = at?.x;
  const ay = at?.y;

  /* la cámara se mueve sin avisar: se mira por cuadro, sin pasar por React */
  useEffect(() => {
    if (!editing || !game) return;
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const el = root.current;
      const { view, w, h } = game.getMinimap();
      if (!el || !view.w) return;
      const part = (id: string) => el.querySelector<HTMLElement>(`[data-id="${id}"]`);
      const [longer, taller, left, right, up, down] = ["longer", "taller", "left", "right", "up", "down"].map((id) => part(id)!);
      const mark = part("mark");
      const W = el.clientWidth;
      const H = el.clientHeight;
      const k = W / view.w;
      const half = CAMERA.editMargin / k / 2;
      const endX = view.x + view.w;
      const grow = w < LEVEL.maxW;
      const rise = h < LEVEL.maxH;
      const showLonger = grow && endX > w + half;
      const showTaller = rise && view.y < -half;
      left.hidden = view.x <= 0.05;
      right.hidden = showLonger || (!grow && endX >= w - 0.05);
      up.hidden = showTaller || (!rise && view.y <= 0.05);
      down.hidden = view.y + view.h >= h - 0.05;
      longer.hidden = !showLonger;
      taller.hidden = !showTaller;
      const midY = (Math.max(0, -view.y * k) + Math.min(H, (h - view.y) * k)) / 2;
      longer.style.transform = `translate(${Math.min(W - 64, (w - view.x) * k + 4)}px, ${midY - 40}px)`;
      const midX = (Math.max(0, -view.x * k) + Math.min(W, (w - view.x) * k)) / 2;
      taller.style.transform = `translate(${midX - 70}px, ${Math.max(4, -view.y * k - 62)}px)`;
      if (mark) {
        mark.style.width = mark.style.height = `${k}px`;
        mark.style.transform = `translate(${((ax ?? 0) - view.x) * k}px, ${((ay ?? 0) - view.y) * k}px)`;
      }
    };
    frame();
    return () => cancelAnimationFrame(raf);
  }, [game, editing, ax, ay]);

  function pan(dx: number, dy: number) {
    if (!game) return;
    const { view } = game.getMinimap();
    game.panTo(view.x + view.w / 2 + dx, view.y + view.h / 2 + dy);
  }

  function stop() {
    clearTimeout(timers.current.wait);
    clearInterval(timers.current.run);
  }
  useEffect(() => stop, []);

  /* un toque avanza un tramo; mantener apretado sigue */
  function press(e: ReactPointerEvent, x: number, y: number) {
    e.preventDefault();
    stop();
    pan(x * TAP, y * TAP);
    timers.current.wait = window.setTimeout(() => {
      timers.current.run = window.setInterval(() => pan((x * SPEED) / 60, (y * SPEED) / 60), 1000 / 60);
    }, HOLD_MS);
  }

  const tip = problem ? "" : hint(snap);
  return (
    <div ref={root} className={styles.overlay} onContextMenu={(e) => e.preventDefault()}>
      {ARROWS.map((a) => (
        <button
          key={a.dir}
          data-id={a.dir}
          type="button"
          className={`${styles.arrow} ${styles[a.dir]}`}
          aria-label={a.label}
          hidden
          onPointerDown={(e) => press(e, a.x, a.y)}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
          /* con teclado no hay pointerdown */
          onClick={(e) => e.detail === 0 && pan(a.x * TAP, a.y * TAP)}
        >
          {a.icon}
        </button>
      ))}
      <button data-id="longer" type="button" className={`${styles.plus} ${styles.longer}`} aria-label="Hacer el mapa más largo" hidden onClick={() => zone && game?.setLength(zone.w + LEVEL.segment)}>
        <b>+</b>
        <span>Más largo</span>
      </button>
      <button data-id="taller" type="button" className={`${styles.plus} ${styles.taller}`} aria-label="Hacer el mapa más alto" hidden onClick={() => zone && game?.setZoneHeight(zone.h + LEVEL.hStep)}>
        <b>+</b>
        <span>Más alto</span>
      </button>
      {at && <span data-id="mark" className={styles.mark} aria-hidden="true" />}
      {tip && (
        <p className={styles.tip} role="status">
          {tip}
        </p>
      )}
      {problem && (
        <div className={styles.problem} role="alert">
          <span>{friendly(problem)}</span>
          <button type="button" onClick={playAnyway}>
            Jugar igual
          </button>
        </div>
      )}
    </div>
  );
}
