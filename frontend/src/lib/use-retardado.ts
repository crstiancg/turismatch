"use client";

import { useEffect, useState } from "react";

/** El valor, pero solo después de `ms` sin cambios (para no buscar en cada tecla). */
export function useRetardado<T>(valor: T, ms = 300): T {
  const [retardado, setRetardado] = useState(valor);
  useEffect(() => {
    const t = setTimeout(() => setRetardado(valor), ms);
    return () => clearTimeout(t);
  }, [valor, ms]);
  return retardado;
}
