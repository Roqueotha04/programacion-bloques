/* Cámara: sigue al personaje con suavizado independiente de los cuadros por segundo. */
import { CAMERA } from "./config";
import type { Camera, View, World } from "./types";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** zoom al jugar: entran tilesHigh celdas de alto y al menos minTilesWide de ancho */
export function zoomFor(view: View): number {
  return clamp(Math.min(view.h / CAMERA.tilesHigh, view.w / CAMERA.minTilesWide), CAMERA.minZoom, CAMERA.maxZoom);
}

export function followCamera(cam: Camera, world: World, alpha: number, view: View, dt: number): void {
  const { player: p, tuning: t } = world;
  const zone = world.level.zones[world.zone];
  const ease = (k: number) => 1 - Math.exp(-k * dt);
  cam.zoom = zoomFor(view);
  const x = p.px + (p.x - p.px) * alpha + t.width / 2;
  // se siguen los pies: al deslizarse la caja se achica y la cámara no se mueve
  const y = p.py + (p.y - p.py) * alpha + p.h - t.height / 2;

  cam.look += (p.facing * CAMERA.lookAhead - cam.look) * ease(CAMERA.kLook);
  cam.x += (x + cam.look - cam.x) * ease(CAMERA.kx);

  // en el aire no se mueve mientras el personaje siga dentro de la banda muerta
  // caída larga (no un salto común): mira hacia abajo hasta aterrizar o frenar
  cam.dive = !p.grounded && p.vy > CAMERA.diveSpeed && (cam.dive || y - cam.y > CAMERA.diveFrom);
  const ty = cam.dive ? y + CAMERA.lookDown : p.grounded ? y : clamp(cam.y, y - CAMERA.deadY, y + CAMERA.deadY);
  cam.y += (ty - cam.y) * ease(cam.dive ? CAMERA.kDive : CAMERA.ky);
  // en caídas rápidas no se puede ir de la pantalla
  const margin = Math.max(0, view.h / cam.zoom / 2 - 1);
  cam.y = clamp(cam.y, y - margin, y + margin);

  clampCamera(cam, zone, view);
}

export function clampCamera(cam: Camera, level: { w: number; h: number }, view: View): void {
  const hw = view.w / cam.zoom / 2;
  const hh = view.h / cam.zoom / 2;
  cam.x = level.w <= hw * 2 ? level.w / 2 : clamp(cam.x, hw, level.w - hw);
  // nivel más bajo que la vista: apoyado abajo
  cam.y = level.h <= hh * 2 ? level.h - hh : clamp(cam.y, hh, level.h - hh);
}

export function screenToCell(cam: Camera, view: View, sx: number, sy: number): { x: number; y: number } {
  return {
    x: Math.floor(cam.x + (sx - view.w / 2) / cam.zoom),
    y: Math.floor(cam.y + (sy - view.h / 2) / cam.zoom),
  };
}
