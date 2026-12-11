import type { Env } from "@/lib/videojuego/types";
import styles from "./aventura.module.css";

/* el dibujo de cada mundo, en un cuadrado de 100x100 */
const SKY: Record<Env, [string, string]> = {
  city: ["#1a0b3d", "#5b1c6e"],
  cave: ["#070b1a", "#16324a"],
  ice: ["#0b2a55", "#7fd0ee"],
  space: ["#02030c", "#171248"],
  ultra: ["#000000", "#2a0640"],
};

const STARS = [[8, 12], [22, 6], [37, 17], [55, 8], [71, 20], [90, 9], [14, 31], [94, 36], [63, 33], [45, 27]];
const stars = STARS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 0.6 : 1} fill="#fff" />);

/* edificios: x, ancho, alto, color del borde */
const TOWERS: [number, number, number, string][] = [[2, 15, 46, "#22d3ee"], [19, 13, 62, "#ff4fd8"], [34, 18, 38, "#ffd23f"], [54, 14, 70, "#22d3ee"], [70, 12, 50, "#ff4fd8"], [84, 14, 58, "#a56bff"]];

const crystal = (x: number, y: number, w: number, h: number, c: string) => (
  <g key={`${x}-${y}`}>
    <path d={`M${x} ${y}l${w / 2} ${-h}l${w / 2} ${h}z`} fill={c} />
    <path d={`M${x + w / 2} ${y - h}l${w / 2} ${h}h${-w / 2}z`} fill="#000" opacity="0.25" />
  </g>
);

function Scene({ env }: { env: Env }) {
  if (env === "city")
    return (
      <>
        {stars}
        <circle cx="78" cy="20" r="11" fill="#ffb3ef" />
        {TOWERS.map(([x, w, h, c]) => (
          <g key={x}>
            <rect x={x} y={88 - h} width={w} height={h} fill="#0d0a2b" stroke={c} strokeWidth="1" />
            {Array.from({ length: Math.floor((h - 8) / 8) }, (_, i) => (
              <path key={i} d={`M${x + 3} ${93 - h + i * 8}h3m${w - 12} 0h3`} stroke={c} strokeWidth="3" opacity={(i + x) % 3 ? 0.9 : 0.3} />
            ))}
          </g>
        ))}
        <rect y="88" width="100" height="12" fill="#0a0620" />
        <path d="M0 89h100" stroke="#22d3ee" strokeWidth="2" />
      </>
    );
  if (env === "cave")
    return (
      <>
        <path d="M0 0h100v18l-8 14-7-20-10 28-9-22-12 12-11-18-9 30-10-26-9 16-9-14-6 10z" fill="#1d2440" />
        {crystal(6, 86, 16, 36, "#57e1ff")}
        {crystal(18, 88, 12, 22, "#a56bff")}
        {crystal(38, 84, 24, 52, "#a56bff")}
        {crystal(56, 88, 14, 28, "#5effc4")}
        {crystal(73, 87, 18, 40, "#57e1ff")}
        <path d="M0 84q25-8 50 0t50 0v16H0z" fill="#111730" />
      </>
    );
  if (env === "ice")
    return (
      <>
        <path d="M0 30q25-22 50-6t50-10" fill="none" stroke="#5effc4" strokeWidth="7" opacity="0.45" />
        <path d="M-6 84 28 30l34 54z" fill="#bfe9fb" />
        <path d="M34 84 70 22l36 62z" fill="#8fc6e8" />
        <path d="M28 30l11 17-7-3-5 6-6-5-5 3zM70 22l12 21-8-4-5 7-5-6-6 3z" fill="#fff" />
        <path d="M0 80q30-10 55 0t45-2v22H0z" fill="#e9f8ff" />
        {STARS.map(([x, y], i) => (
          <circle key={i} cx={(x * 1.3) % 100} cy={y * 2 + 6} r="1.3" fill="#fff" />
        ))}
      </>
    );
  if (env === "space")
    return (
      <>
        {stars}
        <circle cx="70" cy="68" r="26" fill="#4d7dff" />
        <path d="M52 52q14 4 22 0t18 8M46 74q16-6 28 4t20 0" fill="none" stroke="#5effc4" strokeWidth="5" opacity="0.7" />
        <ellipse cx="70" cy="68" rx="40" ry="9" fill="none" stroke="#ffd23f" strokeWidth="2.5" transform="rotate(-18 70 68)" />
        <g transform="translate(30 34) rotate(-16)">
          <path d="M-24 0h48" stroke="#9aa7bd" strokeWidth="2.5" />
          <rect x="-25" y="-12" width="9" height="24" fill="#2f6bd8" stroke="#bff6ff" />
          <rect x="16" y="-12" width="9" height="24" fill="#2f6bd8" stroke="#bff6ff" />
          <circle r="10" fill="#e8ecf8" />
          <circle r="4" fill="#ff5a62" />
        </g>
      </>
    );
  return (
    <>
      <g stroke="#a56bff" strokeWidth="0.6" opacity="0.55">
        {[-60, -30, 0, 20, 40, 50, 60, 80, 100, 130, 160].map((x) => (
          <path key={x} d={`M50 52 ${x} 100`} />
        ))}
        <path d="M0 76h100M0 84h100M0 94h100" />
      </g>
      <g className={styles.rays} stroke="#ffd23f" strokeWidth="1.2">
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d="M50 8v8" transform={`rotate(${i * 22.5} 50 46)`} />
        ))}
      </g>
      <g fill="none" strokeWidth="2">
        <ellipse className={styles.spin} cx="50" cy="46" rx="32" ry="12" stroke="#22d3ee" />
        <ellipse className={styles.spinBack} cx="50" cy="46" rx="32" ry="12" stroke="#ff4fd8" />
      </g>
      <path d="M50 28l16 9v18l-16 9-16-9V37z" fill="#2b0a55" stroke="#fff" strokeWidth="1.5" />
      <circle className={styles.pulse} cx="50" cy="46" r="8" fill="#fff" />
      <circle cx="50" cy="46" r="3.5" fill="#ff2e88" />
    </>
  );
}

export function WorldArt({ env }: { env: Env }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <linearGradient id={`vj-sky-${env}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={SKY[env][0]} />
        <stop offset="1" stopColor={SKY[env][1]} />
      </linearGradient>
      <rect width="100" height="100" fill={`url(#vj-sky-${env})`} />
      <Scene env={env} />
    </svg>
  );
}
