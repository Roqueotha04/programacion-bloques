"use client";

import { useRef } from "react";
import styles from "./videojuego.module.css";

/** nombre del nivel: se guarda al salir del campo o con Enter; Escape lo deja como estaba */
export function NameField({ name, onRename, disabled }: { name: string; onRename: (name: string) => void; disabled?: boolean }) {
  const cancel = useRef(false);
  return (
    <input
      key={name}
      className={styles.name}
      aria-label="Nombre del nivel"
      defaultValue={name}
      maxLength={30}
      disabled={disabled}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== "Escape") return;
        cancel.current = e.key === "Escape";
        e.currentTarget.blur();
      }}
      onBlur={(e) => {
        const next = e.target.value.trim();
        if (cancel.current || !next) e.target.value = name;
        else if (next !== name) onRename(next);
        cancel.current = false;
      }}
    />
  );
}
