"use client";

import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { pieceByChar } from "@/lib/videojuego/pieces";
import type { Game, Snapshot } from "@/lib/videojuego/types";
import styles from "./editor.module.css";

/** píxeles del canvas por celda */
const K = 4;

/** toda la zona; el recuadro es lo que se ve. Tocar o arrastrar mueve la cámara. */
export function Minimap({ game, snap }: { game: Game | null; snap: Snapshot }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { zone, revision, ready, mode } = snap;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !game || !ready || mode !== "edit") return;
    const g = canvas.getContext("2d")!;
    /* las piezas se dibujan una vez; por cuadro solo cambia el recuadro */
    const base = document.createElement("canvas");
    const first = game.getMinimap();
    base.width = canvas.width = first.w * K;
    base.height = canvas.height = first.h * K;
    const b = base.getContext("2d")!;
    first.rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const p = pieceByChar(row[x]);
        if (!p) continue;
        b.fillStyle = p.tint;
        b.fillRect(x * K, y * K, K, K);
      }
    });
    let raf = 0;
    let last = "";
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const { view } = game.getMinimap();
      const key = `${view.x},${view.y},${view.w},${view.h}`;
      if (key === last) return;
      last = key;
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.drawImage(base, 0, 0);
      g.strokeStyle = "#fff";
      g.lineWidth = 3;
      g.strokeRect(view.x * K, Math.max(1.5, view.y * K), view.w * K, Math.min(view.h * K, canvas.height - 3));
    };
    frame();
    return () => cancelAnimationFrame(raf);
  }, [game, zone, revision, ready, mode]);

  function pan(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (!game || !ready) return;
    const r = e.currentTarget.getBoundingClientRect();
    const { w, h } = game.getMinimap();
    game.panTo(((e.clientX - r.left) / r.width) * w, ((e.clientY - r.top) / r.height) * h);
  }

  return (
    <div className={styles.minimap}>
      <canvas
        ref={ref}
        style={{ maxWidth: (snap.zones[zone]?.w ?? 60) * 6 }}
        aria-label="Mapa de la zona"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          pan(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) pan(e);
        }}
      />
    </div>
  );
}
