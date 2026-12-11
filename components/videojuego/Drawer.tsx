"use client";

import { useEffect, useState } from "react";
import { PIECES, PIECE_LIST, pieceByChar } from "@/lib/videojuego/pieces";
import type { Category, Game, Piece, PieceId, Snapshot, Tool } from "@/lib/videojuego/types";
import { ToolIcon } from "./ToolIcon";
import styles from "./editor.module.css";

type Group = "suelo" | "peligros" | "premios" | "enemigos" | "especiales";

/** los cinco botones de abajo; first = la pieza que se elige la primera vez */
const GROUPS: { id: Group; name: string; first: PieceId }[] = [
  { id: "suelo", name: "Suelo", first: "ground" },
  { id: "peligros", name: "Peligros", first: "spikes" },
  { id: "premios", name: "Premios", first: "coin" },
  { id: "enemigos", name: "Enemigos", first: "walker" },
  { id: "especiales", name: "Especiales", first: "checkpoint" },
];
const BY_CATEGORY: Record<Category, Group> = {
  terreno: "suelo",
  peligros: "peligros",
  objetos: "premios",
  enemigos: "enemigos",
  especiales: "especiales",
  adornos: "especiales",
};
const groupOf = (p: Piece): Group => (p.id === "spring" ? "suelo" : BY_CATEGORY[p.category]);

/** nombres cortos para los botones */
const SHORT: Partial<Record<PieceId, string>> = {
  conveyorL: "Cinta ←",
  conveyorR: "Cinta →",
  movingH: "Va y viene",
  sawH: "Sierra ↔",
  sawV: "Sierra ↕",
  cannonL: "Cañón ←",
  cannonR: "Cañón →",
  blockOn: "Bloque sí",
  blockOff: "Bloque no",
};

/** abajo: categorías, la fila de piezas de la elegida, Borrar y Deshacer */
export function Palette({ game, snap }: { game: Game | null; snap: Snapshot }) {
  const [open, setOpen] = useState<Group | null>(null);
  const [last, setLast] = useState(() => Object.fromEntries(GROUPS.map((g) => [g.id, g.first])) as Record<Group, PieceId>);
  const current = snap.tool === "erase" || snap.tool === "pan" ? null : groupOf(PIECES[snap.tool]);
  const editing = snap.mode === "edit";
  const off = !snap.ready;
  /* portales que quedaron sin pareja */
  const alone = new Set(snap.warnings.filter((w) => w.code === "portal").map((w) => w.text.split(":")[0]));

  function pickGroup(id: Group) {
    game?.setTool(last[id]);
    setOpen(open === id ? null : id);
  }

  function pickPiece(p: Piece) {
    game?.setTool(p.id);
    setLast({ ...last, [groupOf(p)]: p.id });
    /* en pantallas bajas la fila se cierra sola, para ver el mapa */
    if (window.innerHeight < 500) setOpen(null);
  }

  /* teclas 1 a 5: categorías; 6: borrar */
  useEffect(() => {
    if (!editing) return;
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target instanceof Element && e.target.closest("input, textarea, select"))) return;
      const g = GROUPS[Number(e.key) - 1];
      const tool: Tool | undefined = g ? last[g.id] : e.key === "6" ? "erase" : undefined;
      if (!tool) return;
      game?.setTool(tool);
      setOpen(g?.id ?? null);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [game, last, editing]);

  return (
    <nav className={styles.palette} aria-label="Piezas">
      {open && (
        <div className={styles.row}>
          {PIECE_LIST.filter((p) => !p.builtinOnly && groupOf(p) === open).map((p) => (
            <button key={p.id} type="button" className={styles.piece} aria-pressed={snap.tool === p.id} disabled={off} onClick={() => pickPiece(p)}>
              <ToolIcon tool={p.id} hero={snap.look.hero} size={40} />
              <span>{SHORT[p.id] ?? p.name}</span>
              {p.touch === "portal" && alone.has(pieceByChar(p.ch)!.name) && <b className={styles.badge}>falta 1</b>}
            </button>
          ))}
        </div>
      )}
      <div className={styles.bar}>
        {GROUPS.map((g) => (
          <button key={g.id} type="button" className={styles.group} aria-pressed={current === g.id} aria-expanded={open === g.id} disabled={off} onClick={() => pickGroup(g.id)}>
            <ToolIcon tool={last[g.id]} hero={snap.look.hero} size={32} />
            <span>{g.name}</span>
          </button>
        ))}
        <button
          type="button"
          className={`${styles.group} ${styles.erase}`}
          aria-pressed={snap.tool === "erase"}
          disabled={off}
          onClick={() => {
            game?.setTool("erase");
            setOpen(null);
          }}
        >
          <ToolIcon tool="erase" size={32} />
          <span>Borrar</span>
        </button>
        <button type="button" className={`${styles.group} ${styles.undo}`} title="Deshacer (Ctrl+Z)" disabled={!snap.canUndo} onClick={() => game?.undo()}>
          <i aria-hidden="true">↶</i>
          <span>Deshacer</span>
        </button>
      </div>
    </nav>
  );
}
