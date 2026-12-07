import type { KeyColor, Snapshot } from "@/lib/videojuego/types";
import hud from "./hud.module.css";
import { ToolIcon } from "./ToolIcon";
import styles from "./videojuego.module.css";

const KEY_ICON = { red: "keyRed", blue: "keyBlue", yellow: "keyYellow" } as const;
const KEY_NAME: Record<KeyColor, string> = { red: "roja", blue: "azul", yellow: "amarilla" };

/** corazones, monedas, gemas, llaves y, en PC, la ayuda de teclas */
export function Hud({ snap, aventura }: { snap: Snapshot; aventura?: boolean }) {
  return (
    <div className={styles.hud}>
      <div className={styles.stats}>
        <span className={styles.hearts} role="img" aria-label={`Corazones: ${snap.hearts} de ${snap.maxHearts}`}>
          {snap.infinite && <b>∞</b>}
          {Array.from({ length: snap.infinite ? 1 : snap.maxHearts }, (_, i) => (
            <svg key={i} viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path
                d="M12 21C-3 11 4 0 12 7c8-7 15 4 0 14z"
                fill={i < snap.hearts ? "#ff5a62" : "none"}
                stroke="#fff"
                strokeWidth="2"
              />
            </svg>
          ))}
        </span>
        {!aventura && snap.totalGems > 0 && (
          <span className={styles.coins} aria-label="Gemas">
            <ToolIcon tool="gem" />
            {snap.gems}/{snap.totalGems}
          </span>
        )}
        {snap.keys.length > 0 && (
          <span className={styles.coins} role="img" aria-label={`Llaves: ${snap.keys.map((k) => KEY_NAME[k]).join(", ")}`}>
            {snap.keys.map((k) => (
              <ToolIcon key={k} tool={KEY_ICON[k]} />
            ))}
          </span>
        )}
        {snap.totalCoins > 0 && (
          <span className={styles.coins} aria-label="Monedas">
            <ToolIcon tool="coin" />
            {snap.coins}/{snap.totalCoins}
          </span>
        )}
      </div>
      {aventura && (
        <ul className={hud.goals} aria-label="Estrellas del nivel">
          <li>★ Llegar</li>
          <li data-state={snap.totalGems > 0 && snap.gems >= snap.totalGems ? "done" : undefined}>
            ★ <ToolIcon tool="gem" /> {snap.gems}/{snap.totalGems}
          </li>
          <li data-state={snap.damaged ? "lost" : "done"}>★ Sin daño</li>
        </ul>
      )}
      {snap.boss?.here && snap.boss.hp > 0 && (
        <div className={hud.boss} role="meter" aria-label={snap.boss.name} aria-valuemin={0} aria-valuemax={snap.boss.max} aria-valuenow={snap.boss.hp}>
          <strong>{snap.boss.name}</strong>
          <span>
            {Array.from({ length: snap.boss.max }, (_, i) => (
              <i key={i} data-on={i < (snap.boss?.hp ?? 0) ? "" : undefined} />
            ))}
          </span>
        </div>
      )}
      <p className={styles.hint}>← → mover · Espacio saltar · Shift correr · ↓ deslizarse al correr · ↓ + saltar para bajar de una plataforma{snap.powers.includes("dash") && " · X dash"}</p>
    </div>
  );
}
