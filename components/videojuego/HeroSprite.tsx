"use client";

import { useEffect, useRef } from "react";
import { heroFrame } from "@/lib/videojuego/heroes";
import { loadLook } from "@/lib/videojuego/storage";
import type { Look } from "@/lib/videojuego/types";

const CYCLE = ["walk1", "idle", "walk2", "idle"] as const;
const FRAME_MS = 140;

/** el personaje caminando; sin look, el guardado */
export function HeroSprite({ look, className }: { look?: Look; className: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const shown = look ?? loadLook();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0;
    const draw = () => {
      const img = heroFrame(shown.hero, still ? "idle" : CYCLE[i++ % CYCLE.length], shown);
      canvas.width = img.width;
      canvas.height = img.height;
      canvas.getContext("2d")!.drawImage(img, 0, 0);
    };
    draw();
    const t = setInterval(draw, FRAME_MS);
    return () => clearInterval(t);
  }, [look]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
