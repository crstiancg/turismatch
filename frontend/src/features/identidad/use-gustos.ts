"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Esquemas } from "@/lib/api/cliente";
import { datos } from "@/lib/api/errores";
import { useSesion } from "@/lib/sesion/almacen";

export const clavesGustos = { mios: ["yo", "gustos"] as const };

/** De dónde soy y qué me gusta (para volver a editarlo). */
export function useMisGustos() {
  return useQuery({ queryKey: clavesGustos.mios, queryFn: async () => datos(await api.GET("/api/yo/gustos")) });
}

/** Guarda los gustos: cierra la bienvenida y rehace el inicio "Para ti". */
export function useGuardarGustos() {
  const qc = useQueryClient();
  const actualizarCuenta = useSesion((s) => s.actualizarCuenta);
  return useMutation({
    mutationFn: async (body: Esquemas["GuardarGustosRequest"]) => datos(await api.PUT("/api/yo/gustos", { body })),
    onSuccess: (gustos) => {
      actualizarCuenta({ bienvenidaPendiente: false });
      qc.setQueryData(clavesGustos.mios, gustos);
      void qc.invalidateQueries({ queryKey: ["feed"] });
    },
  });
}
