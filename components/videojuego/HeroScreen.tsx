"use client";

import { useState } from "react";
import { HEROES, defaultLook, drawHeroIcon } from "@/lib/videojuego/heroes";
import { HERO_STARS, heroOpen, loadProgress, totalStars } from "@/lib/videojuego/progress";
import { loadLook, saveLook } from "@/lib/videojuego/storage";
import type { Look } from "@/lib/videojuego/types";
import { HeroSprite } from "./HeroSprite";
import styles from "./menu.module.css";
import { PowersPanel } from "./PowersPanel";
import ui from "./videojuego.module.css";

const COLORS = ["#ff5a62", "#ff9a2e", "#ffd23f", "#6fe05a", "#2fe6b0", "#57e1ff", "#4d7dff", "#a56bff", "#e05cff", "#f4f6ff", "#9aa7bd", "#2a2f55"];
const PARTS = [
  { key: "main", name: "Color principal" },
  { key: "secondary", name: "Color secundario" },
  { key: "detail", name: "Detalle" },
] as const;

export function HeroScreen({ back }: { back: () => void }) {
  const [progress] = useState(loadProgress);
  /* un héroe que todavía no ganó (elegido con `?profe`) vuelve a la Exploradora */
  const [look, setLook] = useState(() => {
    const saved = loadLook();
    if (heroOpen(progress, saved.hero)) return saved;
    const first = defaultLook(HEROES[0].id);
    saveLook(first);
    return first;
  });
  const [tab, setTab] = useState<"hero" | "powers">("hero");
  const change = (next: Look) => {
    setLook(next);
    saveLook(next);
  };
  const factory = defaultLook(look.hero);

  return (
    <div className={styles.screen}>
      <header className={styles.head}>
        <button type="button" className={ui.btn} onClick={back}>
          ← Volver
        </button>
        <h2>Mi personaje</h2>
      </header>
      <div className={styles.tabs}>
        <button type="button" className={ui.btn} aria-pressed={tab === "hero"} onClick={() => setTab("hero")}>
          Personaje
        </button>
        <button type="button" className={ui.btn} aria-pressed={tab === "powers"} onClick={() => setTab("powers")}>
          Poderes
        </button>
      </div>
      {tab === "powers" && <PowersPanel />}
      <div className={styles.dress} hidden={tab !== "hero"}>
        <div className={styles.stand}>
          <HeroSprite look={look} className={styles.huge} />
        </div>
        <div className={styles.options}>
          <div className={styles.heroes}>
            {HEROES.map((h) => {
              const open = heroOpen(progress, h.id);
              return (
                <button key={h.id} type="button" className={styles.hero} aria-pressed={h.id === look.hero} disabled={!open} onClick={() => h.id !== look.hero && change(defaultLook(h.id))}>
                  <canvas
                    aria-hidden="true"
                    ref={(el) => {
                      if (el) drawHeroIcon(el, h.id, h.id === look.hero ? look : undefined);
                    }}
                  />
                  {h.name}
                  {!open && <small>🔒 {HERO_STARS[h.id]} ★</small>}
                </button>
              );
            })}
          </div>
          {HEROES.some((h) => !heroOpen(progress, h.id)) && <p className={styles.have}>Tenés {totalStars(progress)} ★ en la Aventura</p>}
          {PARTS.map((part) => (
            <fieldset key={part.key} className={styles.colors}>
              <legend>{part.name}</legend>
              {[factory[part.key], ...COLORS.filter((c) => c !== factory[part.key])].map((c) => (
                <button
                  key={c}
                  type="button"
                  className={styles.swatch}
                  style={{ background: c }}
                  aria-label={`${part.name} ${c}`}
                  aria-pressed={look[part.key] === c}
                  onClick={() => change({ ...look, [part.key]: c })}
                />
              ))}
            </fieldset>
          ))}
        </div>
      </div>
    </div>
  );
}
