"use client";

import { useSyncExternalStore } from "react";

/** true si la consulta de medios se cumple (p. ej. "(min-width: 100rem)"). En el servidor, false. */
export function useMedia(consulta: string) {
  return useSyncExternalStore(
    (avisar) => {
      const m = window.matchMedia(consulta);
      m.addEventListener("change", avisar);
      return () => m.removeEventListener("change", avisar);
    },
    () => window.matchMedia(consulta).matches,
    () => false,
  );
}
