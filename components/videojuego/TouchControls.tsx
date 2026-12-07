"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from "react";
import type { Button, Input } from "@/lib/videojuego/types";
import styles from "./touch.module.css";

const RUN_KEY = "videojuego-geni-correr";
/** parte de afuera de cada flecha que hace correr */
const EDGE = 0.35;

function loadAlways(): boolean {
  try {
    return localStorage.getItem(RUN_KEY) === "1";
  } catch {
    return false;
  }
}

/** drop: el dedo pasó de abajo a saltar, así que abajo sigue apretado (bajar de una plataforma con un solo pulgar) */
type Press = { btn: Button; run: boolean; drop?: boolean };

/* En equipos con mouse y pantalla táctil los botones aparecen después del primer toque */
let touched = false;
const listeners = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener(
    "pointerdown",
    (e) => {
      if (touched || e.pointerType !== "touch") return;
      touched = true;
      listeners.forEach((fn) => fn());
    },
    true,
  );
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function TouchControls({ input, dash }: { input: Pick<Input, "set">; dash?: boolean }) {
  const show = useSyncExternalStore(subscribe, () => touched, () => false);
  const keys = useRef<Partial<Record<Button, HTMLDivElement | null>>>({});
  /* dedo -> botón que tiene apretado */
  const held = useRef(new Map<number, Press>());
  const [always, setAlways] = useState(loadAlways);

  function paint() {
    const all = [...held.current.values()];
    for (const [btn, el] of Object.entries(keys.current)) {
      el?.toggleAttribute("data-on", all.some((p) => p.btn === btn));
      el?.toggleAttribute("data-run", all.some((p) => p.btn === btn && p.run));
    }
  }

  /* sin estado de React: el toque va directo a la entrada y al DOM */
  function press(id: number, next: Press | null) {
    const source = "touch:" + id;
    const prev = held.current.get(id);
    if (prev && prev.btn !== next?.btn) input.set(prev.btn, source, false);
    const drop = next?.btn === "jump" && (prev?.btn === "down" || !!prev?.drop);
    input.set("down", source + ":drop", drop);
    if (next) {
      held.current.set(id, { ...next, drop });
      /* se reenvía aunque no cambie: input.reset() pudo soltarlo (el salto no, para no saltar solo) */
      if (next.btn !== "jump" || prev?.btn !== "jump") input.set(next.btn, source, true);
    } else held.current.delete(id);
    input.set("run", source, next?.run ?? false);
    paint();
  }

  useEffect(() => {
    const map = held.current;
    const els = keys.current;
    const releaseAll = () => {
      map.forEach((p, id) => {
        input.set(p.btn, "touch:" + id, false);
        input.set("run", "touch:" + id, false);
        input.set("down", "touch:" + id + ":drop", false);
        els[p.btn]?.removeAttribute("data-on");
        els[p.btn]?.removeAttribute("data-run");
      });
      map.clear();
    };
    window.addEventListener("blur", releaseAll);
    document.addEventListener("visibilitychange", releaseAll);
    return () => {
      window.removeEventListener("blur", releaseAll);
      document.removeEventListener("visibilitychange", releaseAll);
      releaseAll();
    };
  }, [input]);

  /* el pulgar puede deslizar entre botones: se decide por la posición dentro del control */
  function pick(e: ReactPointerEvent<HTMLDivElement>): Press {
    const x = e.clientX;
    if (e.currentTarget.dataset.zone === "action") {
      const down = keys.current.down!.getBoundingClientRect();
      const jump = keys.current.jump!.getBoundingClientRect();
      const mid = keys.current.dash?.getBoundingClientRect();
      if (mid && x >= (down.right + mid.left) / 2 && x < (mid.right + jump.left) / 2) return { btn: "dash", run: false };
      return { btn: x < (down.right + (mid ?? jump).left) / 2 ? "down" : "jump", run: false };
    }
    const r = e.currentTarget.getBoundingClientRect();
    const left = keys.current.left!.getBoundingClientRect();
    const right = keys.current.right!.getBoundingClientRect();
    const btn = x < (left.right + right.left) / 2 || x < r.left ? "left" : "right";
    const outer = btn === "left" ? x < left.left + left.width * EDGE : x > right.right - right.width * EDGE;
    return { btn, run: always || outer };
  }

  function toggleAlways() {
    setAlways(!always);
    try {
      localStorage.setItem(RUN_KEY, always ? "0" : "1");
    } catch {
      // sin acceso: vale hasta salir
    }
  }

  function onDown(e: ReactPointerEvent<HTMLDivElement>) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    press(e.pointerId, pick(e));
  }
  function onMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (held.current.has(e.pointerId)) press(e.pointerId, pick(e));
  }
  function onEnd(e: ReactPointerEvent<HTMLDivElement>) {
    press(e.pointerId, null);
  }

  const key = (btn: Button, label: string, path: string) => (
    <div
      ref={(el) => {
        keys.current[btn] = el;
      }}
      className={`${styles.key} ${btn === "jump" ? styles.jump : btn === "down" || btn === "dash" ? styles.down : ""}`}
      role="button"
      aria-label={label}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={path} />
      </svg>
      {(btn === "left" || btn === "right") && (
        <span className={`${styles.edge} ${btn === "left" ? styles.edgeLeft : styles.edgeRight}`} aria-hidden="true">
          {btn === "left" ? "«" : "»"}
        </span>
      )}
    </div>
  );

  return (
    <div
      className={show ? `${styles.controls} ${styles.show}` : styles.controls}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className={styles.always} role="switch" aria-checked={always} onPointerDown={toggleAlways}>
        Correr siempre
      </div>
      <div className={`${styles.zone} ${styles.move}`} 
        data-zone="move"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onEnd}
        onPointerCancel={onEnd}
        onLostPointerCapture={onEnd}
      >
        {key("left", "Izquierda", "M15 4 5 12l10 8z")}
        {key("right", "Derecha", "M9 4l10 8-10 8z")}
      </div>
      <div className={`${styles.zone} ${styles.action}`} 
        data-zone="action"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onEnd}
        onPointerCancel={onEnd}
        onLostPointerCapture={onEnd}
      >
        {key("down", "Abajo", "M12 19 4 8h16z")}
        {dash && key("dash", "Dash", "M3 5l8 7-8 7zm9 0l9 7-9 7z")}
        {key("jump", "Saltar", "M12 5l8 11H4z")}
      </div>
    </div>
  );
}
