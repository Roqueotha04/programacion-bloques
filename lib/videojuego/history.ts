import type { History, Memento } from "./types";

const MAX = 100;

/* Deshacer y rehacer por fotos del nivel: sirve igual para un trazo, una zona o el largo */
export function createHistory(): History {
  const done: Memento[] = [];
  const undone: Memento[] = [];
  const swap = (from: Memento[], to: Memento[], current: Memento) => {
    const m = from.pop();
    if (!m) return null;
    to.push(current);
    return m;
  };
  return {
    push(before) {
      done.push(before);
      if (done.length > MAX) done.shift();
      undone.length = 0;
    },
    undo: (current) => swap(done, undone, current),
    redo: (current) => swap(undone, done, current),
    canUndo: () => done.length > 0,
    canRedo: () => undone.length > 0,
    clear() {
      done.length = 0;
      undone.length = 0;
    },
  };
}
