"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** Filtros guardados en la URL: se pueden compartir y sobreviven al "atrás" del navegador. */
export function useFiltrosUrl() {
  const parametros = useSearchParams();
  const router = useRouter();
  const camino = usePathname();

  const cambiar = (cambios: Record<string, string | null>) => {
    const nuevos = new URLSearchParams(parametros);
    for (const [clave, valor] of Object.entries(cambios)) {
      if (valor === null || valor === "") nuevos.delete(clave);
      else nuevos.set(clave, valor);
    }
    const query = nuevos.toString();
    router.replace(query ? `${camino}?${query}` : camino, { scroll: false });
  };

  return { leer: (clave: string) => parametros.get(clave), cambiar };
}
