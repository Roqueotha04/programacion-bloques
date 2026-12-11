/* Sonidos sintetizados. El AudioContext se crea con el primer gesto o sonido (nada de window al importar) */
import type { SoundName } from "./types";

let ac: AudioContext | null = null;

/** f2: si va, la nota desliza hasta esa frecuencia */
function tone(f: number, d: number, type: OscillatorType = "sine", vol = 0.12, when = 0, f2?: number) {
  if (!ac) return;
  const t = ac.currentTime + when;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + d + 0.02);
}

let noiseBuf: AudioBuffer | null = null;

/** ruido filtrado: golpes y explosiones */
function noise(d: number, vol: number, freq: number, when = 0) {
  if (!ac) return;
  if (!noiseBuf) {
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const t = ac.currentTime + when;
  const src = ac.createBufferSource();
  const f = ac.createBiquadFilter();
  const g = ac.createGain();
  src.buffer = noiseBuf;
  f.type = "lowpass";
  f.frequency.setValueAtTime(freq, t);
  f.frequency.exponentialRampToValueAtTime(80, t + d);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  src.connect(f).connect(g).connect(ac.destination);
  src.start(t);
  src.stop(t + d + 0.02);
}

const SOUNDS: Record<SoundName, () => void> = {
  jump: () => tone(330, 0.14, "square", 0.05, 0, 700),
  land: () => tone(150, 0.08, "triangle", 0.1, 0, 80),
  goal: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, "triangle", 0.12, i * 0.11)),
  fall: () => tone(420, 0.35, "triangle", 0.11, 0, 110),
  paint: () => tone(820, 0.05, "sine", 0.08),
  erase: () => tone(220, 0.07, "triangle", 0.08),
  slide: () => tone(240, 0.22, "sawtooth", 0.035, 0, 90),
  spring: () => {
    tone(180, 0.22, "square", 0.06, 0, 880);
    tone(360, 0.18, "triangle", 0.07, 0.05, 1320);
  },
  coin: () => {
    tone(988, 0.07, "square", 0.045);
    tone(1319, 0.18, "square", 0.045, 0.06);
  },
  checkpoint: () => [659, 880, 1175].forEach((f, i) => tone(f, 0.16, "triangle", 0.1, i * 0.08)),
  hurt: () => tone(300, 0.2, "sawtooth", 0.07, 0, 90),
  die: () => [392, 294, 220, 147].forEach((f, i) => tone(f, 0.18, "square", 0.055, i * 0.1, f * 0.8)),
  key: () => [784, 988, 1319].forEach((f, i) => tone(f, 0.12, "square", 0.045, i * 0.07)),
  door: () => tone(110, 0.3, "sawtooth", 0.06, 0.15, 220),
  gem: () => [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.12, "sine", 0.09, i * 0.05)),
  life: () => [523, 784, 1047].forEach((f, i) => tone(f, 0.2, "triangle", 0.11, i * 0.1)),
  lava: () => tone(500, 0.4, "sawtooth", 0.07, 0, 60),
  portal: () => tone(260, 0.3, "sine", 0.12, 0, 1400),
  dash: () => {
    tone(900, 0.14, "sawtooth", 0.03, 0, 220);
    noise(0.16, 0.08, 4000);
  },
  doubleJump: () => tone(520, 0.14, "square", 0.05, 0, 1100),
  wallJump: () => tone(400, 0.12, "square", 0.05, 0, 850),
  pound: () => {
    tone(120, 0.2, "square", 0.09, 0, 45);
    noise(0.22, 0.14, 900);
  },
  stomp: () => {
    tone(260, 0.12, "square", 0.07, 0, 620);
    noise(0.09, 0.1, 2400);
  },
  bossHit: () => [200, 150].forEach((f, i) => tone(f, 0.18, "sawtooth", 0.08, i * 0.09, f * 2)),
  bossDown: () => {
    for (let i = 0; i < 6; i++) noise(0.3, 0.16, 1800 - i * 160, i * 0.2);
    [220, 330, 440, 660, 880].forEach((f, i) => tone(f, 0.2, "square", 0.06, 1 + i * 0.1));
  },
  button: () => tone(600, 0.1, "square", 0.05, 0, 300),
  shot: () => tone(170, 0.1, "triangle", 0.06, 0, 90),
};

/** al pintar arrastrando no suena una vez por celda */
const GAP = 70;
const last: Partial<Record<SoundName, number>> = {};

/** crea y reanuda el AudioContext; iOS lo exige dentro de un gesto */
export function unlockSound(): void {
  if (typeof window === "undefined") return;
  try {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ac ??= new Ctor();
    if (ac.state !== "running") void ac.resume();
  } catch {
    /* sin audio: el juego sigue */
  }
}

export function playSound(name: SoundName): void {
  if (typeof window === "undefined") return;
  if (name === "paint" || name === "erase") {
    const now = performance.now();
    if (now - (last[name] ?? -GAP) < GAP) return;
    last[name] = now;
  }
  unlockSound();
  try {
    SOUNDS[name]();
  } catch {
    /* sin audio: el juego sigue */
  }
}
