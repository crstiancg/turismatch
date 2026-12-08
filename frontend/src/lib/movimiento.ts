"use client";

import { useSyncExternalStore } from "react";

const CONSULTA = "(prefers-reduced-motion: reduce)";

function suscribir(avisar: () => void) {
  const medios = window.matchMedia(CONSULTA);
  medios.addEventListener("change", avisar);
  return () => medios.removeEventListener("change", avisar);
}

/**
 * Si la persona pidió menos movimiento en su sistema. Se actualiza si lo cambia con la página abierta. En el servidor
 * (y en el primer pintado) vale `false`: lo que se mueve solo arranca en un efecto, después de conocer el valor real.
 */
export function useMovimientoReducido(): boolean {
  return useSyncExternalStore(
    suscribir,
    () => window.matchMedia(CONSULTA).matches,
    () => false,
  );
}
