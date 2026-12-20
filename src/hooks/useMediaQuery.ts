import { useSyncExternalStore } from "react";

export function useMediaQuery(query: string) {
  function subscribe(onChange: () => void) {
    const mediaList = window.matchMedia(query);
    mediaList.addEventListener("change", onChange);
    return () => mediaList.removeEventListener("change", onChange);
  }

  function getSnapshot() {
    return window.matchMedia(query).matches;
  }

  return useSyncExternalStore(subscribe, getSnapshot);
}
