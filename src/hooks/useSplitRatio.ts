import { useState } from "react";

function readStored(storageKey: string, fallback: number, min: number, max: number) {
  try {
    const raw = window.localStorage.getItem(storageKey);
    const parsed = raw === null ? NaN : Number(raw);
    if (Number.isFinite(parsed)) {
      return Math.min(max, Math.max(min, parsed));
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export function useSplitRatio(storageKey: string, fallback: number, min: number, max: number) {
  const [ratio, setRatio] = useState(() => readStored(storageKey, fallback, min, max));

  function commit(value: number) {
    try {
      window.localStorage.setItem(storageKey, String(value));
    } catch {
      return;
    }
  }

  function reset() {
    setRatio(fallback);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      return;
    }
  }

  return { ratio, setRatio, commit, reset };
}
