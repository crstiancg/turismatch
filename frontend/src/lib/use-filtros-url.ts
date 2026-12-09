"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** Filtros guardados en la URL: se pueden compartir y sobreviven al "atrás" del navegador. */
export function useFiltrosUrl() {
  const parametros = useSearchParams();
  const router = useRouter();
  const camino = usePathname();
  // `router.replace` no cambia `parametros` al instante: si se tocan dos filtros seguidos, el segundo partiría de la
  // URL vieja y borraría el primero. Se recuerda lo último pedido hasta que la URL nueva llega.
  const pendientes = useRef<URLSearchParams | null>(null);
  useEffect(() => {
    pendientes.current = null;
  }, [parametros]);

  const cambiar = (cambios: Record<string, string | null>) => {
    const nuevos = new URLSearchParams(pendientes.current ?? parametros);
    for (const [clave, valor] of Object.entries(cambios)) {
      if (valor === null || valor === "") nuevos.delete(clave);
      else nuevos.set(clave, valor);
    }
    pendientes.current = nuevos;
    const query = nuevos.toString();
    router.replace(query ? `${camino}?${query}` : camino, { scroll: false });
  };

  return { leer: (clave: string) => parametros.get(clave), cambiar };
}
