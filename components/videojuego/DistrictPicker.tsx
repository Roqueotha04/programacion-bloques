"use client";

import { useState } from "react";
import type { Game, Snapshot } from "@/lib/videojuego/types";
import ui from "./videojuego.module.css";

/** pista de pruebas: botón para saltar a otro distrito (abajo de «Salir») */
export function DistrictPicker({ game, snap }: { game: Game; snap: Snapshot }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "absolute", zIndex: 21, top: "calc(max(10px, env(safe-area-inset-top)) + 52px)", left: "max(10px, env(safe-area-inset-left))", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, maxHeight: "60%", overflow: "auto" }}>
      <button
        type="button"
        className={ui.btn}
        aria-expanded={open}
        onClick={(e) => {
          /* sin foco, Espacio salta en vez de apretar el botón */
          e.currentTarget.blur();
          setOpen(!open);
        }}
      >
        {snap.zones[snap.zone]?.name ?? "Distritos"} ▾
      </button>
      {open &&
        snap.zones.map((z, i) => (
          <button
            key={i}
            type="button"
            className={ui.btn}
            aria-pressed={i === snap.zone}
            onClick={(e) => {
              e.currentTarget.blur();
              game.jumpToZone(i);
              setOpen(false);
            }}
          >
            {z.name}
          </button>
        ))}
    </div>
  );
}
