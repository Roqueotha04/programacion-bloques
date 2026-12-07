import type { Button, Input, InputState } from "./types";

const KEYS: Record<string, Button> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowDown: "down",
  KeyS: "down",
  ArrowUp: "jump",
  KeyW: "jump",
  Space: "jump",
  ShiftLeft: "run",
  ShiftRight: "run",
  KeyX: "dash",
  KeyJ: "dash",
};

/* tipos de <input> que no escriben texto: ahí las teclas siguen siendo del juego */
const NOT_TEXT = ["button", "checkbox", "radio", "range", "submit", "reset", "color", "file"];

function typing(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  if (t.isContentEditable || t.tagName === "TEXTAREA" || t.tagName === "SELECT") return true;
  return t instanceof HTMLInputElement && !NOT_TEXT.includes(t.type);
}

export function createInput(): Input {
  const state: InputState = { left: false, right: false, down: false, jump: false, run: false, jumpPressed: false, dash: false, dashPressed: false };
  const sources: Record<Button, Set<string>> = {
    left: new Set(),
    right: new Set(),
    down: new Set(),
    jump: new Set(),
    run: new Set(),
    dash: new Set(),
  };

  function set(btn: Button, source: string, on: boolean) {
    const s = sources[btn];
    if (on) {
      /* cada fuente nueva de salto es un apretón, aunque ya haya otra apretada */
      if (btn === "jump" && !s.has(source)) state.jumpPressed = true;
      if (btn === "dash" && !s.has(source)) state.dashPressed = true;
      s.add(source);
    } else s.delete(source);
    state[btn] = s.size > 0;
  }

  function reset() {
    for (const btn of Object.keys(sources) as Button[]) {
      sources[btn].clear();
      state[btn] = false;
    }
    state.jumpPressed = state.dashPressed = false;
  }

  function attachKeyboard() {
    const down = (e: KeyboardEvent) => {
      /* con Meta apretada el navegador puede no avisar que se soltó una tecla */
      if (e.key === "Meta") return reset();
      const btn = KEYS[e.code];
      if (!btn || e.ctrlKey || e.metaKey || typing(e.target)) return;
      e.preventDefault();
      if (!e.repeat) set(btn, "key:" + e.code, true);
    };
    const up = (e: KeyboardEvent) => {
      const btn = KEYS[e.code];
      if (!btn) return;
      if (!typing(e.target)) e.preventDefault();
      set(btn, "key:" + e.code, false);
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", reset);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", reset);
      reset();
    };
  }

  return { state, set, reset, attachKeyboard };
}
