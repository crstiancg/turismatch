"use client";

import { useCallback, useSyncExternalStore } from "react";

// Preferencias de interfaz del navegador (no datos de la cuenta): se guardan en localStorage.
const oyentes = new Set<() => void>();

function leer(clave: string) {
  try {
    return window.localStorage.getItem(clave) === "1";
  } catch {
    return false; // modo privado o almacenamiento bloqueado: se usa el valor por defecto
  }
}

/** Un sí/no que se recuerda entre visitas. En el servidor siempre es false. */
export function usePreferencia(clave: string): [boolean, (valor: boolean) => void] {
  const valor = useSyncExternalStore(
    (avisar) => {
      oyentes.add(avisar);
      return () => oyentes.delete(avisar);
    },
    () => leer(clave),
    () => false,
  );
  const cambiar = useCallback(
    (nuevo: boolean) => {
      try {
        window.localStorage.setItem(clave, nuevo ? "1" : "0");
      } catch {
        // sin almacenamiento: se queda el valor por defecto
      }
      oyentes.forEach((o) => o());
    },
    [clave],
  );
  return [valor, cambiar];
}
