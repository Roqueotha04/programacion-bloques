import type { Metadata, Viewport } from "next";
import { VideojuegoApp } from "@/components/videojuego/VideojuegoApp";

export const metadata: Metadata = {
  title: "Videojuego",
  description: "Armá tu propio nivel de plataformas y jugalo.",
};

/* sin zoom del navegador: los dedos son para jugar y editar */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function Videojuego() {
  return <VideojuegoApp />;
}
