"use client";

import type { ReactNode } from "react";
import { loadArt, type Art } from "@/lib/videojuego/art";
import { drawHeroIcon } from "@/lib/videojuego/heroes";
import type { HeroId, PieceId, Tool } from "@/lib/videojuego/types";

const ICONS: Partial<Record<Tool, ReactNode>> = {
  erase: (
    <>
      <path d="M4 21L19 6l9 9-13 13H11z" fill="#ff8fc4" />
      <path d="M4 21l6-6 9 9-4 4h-4z" fill="#fff" stroke="#c9497f" strokeWidth="1.5" />
    </>
  ),
  pan: (
    <path
      d="M16 3l5 6h-3v5h5v-3l6 5-6 5v-3h-5v5h3l-5 6-5-6h3v-5H9v3l-6-5 6-5v3h5V9h-3z"
      fill="#dff6ff"
    />
  ),
};

const PIXEL = { objectFit: "contain", imageRendering: "pixelated" } as const;

let art: Promise<Art> | undefined;

/** las piezas se ven con el mismo dibujo que en el juego */
function drawPiece(canvas: HTMLCanvasElement, id: PieceId) {
  (art ??= loadArt()).then((a) => {
    // la bandera se muestra izada
    const img = a.tiles[id][id === "checkpoint" ? 1 : 0];
    const side = Math.max(img.width, img.height);
    // la plataforma ocupa solo las 6 filas de arriba: se centra
    const used = id === "platform" ? 6 : img.height;
    canvas.width = canvas.height = side;
    canvas.getContext("2d")!.drawImage(img, (side - img.width) / 2, Math.floor((side - used) / 2));
  });
}

/** hero: el personaje elegido, que se muestra en "Inicio" */
export function ToolIcon({ tool, hero, size = 30 }: { tool: Tool; hero?: HeroId; size?: number }) {
  if (tool !== "erase" && tool !== "pan")
    return (
      <canvas
        style={{ ...PIXEL, width: size, height: size }}
        aria-hidden="true"
        ref={(el) => {
          if (!el) return;
          if (tool !== "start") drawPiece(el, tool);
          else if (hero) drawHeroIcon(el, hero);
        }}
      />
    );
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      {ICONS[tool]}
    </svg>
  );
}
