"use client";

import { useSyncExternalStore } from "react";
import { CLAVE_TEMA as CLAVE } from "./tema-script";

export type Tema = "sistema" | "claro" | "oscuro";
export const TEMAS: readonly Tema[] = ["sistema", "claro", "oscuro"];

const oyentes = new Set<() => void>();

function leer(): Tema {
  try {
    const t = window.localStorage.getItem(CLAVE);
    return t === "claro" || t === "oscuro" ? t : "sistema";
  } catch {
    return "sistema";
  }
}

function aplicar(tema: Tema) {
  try {
    if (tema === "sistema") window.localStorage.removeItem(CLAVE);
    else window.localStorage.setItem(CLAVE, tema);
  } catch {
    // sin almacenamiento: el tema vale solo para esta visita
  }
  if (tema === "sistema") delete document.documentElement.dataset.tema;
  else document.documentElement.dataset.tema = tema;
  oyentes.forEach((o) => o());
}

/**
 * Cambia el tema. Si el navegador lo permite (y no se pidió menos movimiento), el nuevo tema se revela
 * en un círculo que crece desde `origen` (el botón que se tocó).
 */
export function cambiarTema(tema: Tema, origen?: { x: number; y: number }) {
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reducido || !origen) {
    aplicar(tema);
    return;
  }
  const { x, y } = origen;
  const radio = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const transicion = document.startViewTransition(() => aplicar(tema));
  void transicion.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radio}px at ${x}px ${y}px)`] },
      { duration: 550, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" },
    );
  });
}

/** El tema elegido ("sistema" si no se eligió). En el servidor siempre es "sistema". */
export function useTema(): Tema {
  return useSyncExternalStore(
    (avisar) => {
      oyentes.add(avisar);
      return () => oyentes.delete(avisar);
    },
    leer,
    () => "sistema",
  );
}
