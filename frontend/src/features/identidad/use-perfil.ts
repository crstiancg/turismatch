"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Esquemas } from "@/lib/api/cliente";
import { datos } from "@/lib/api/errores";
import { formulario } from "@/lib/api/multipart";
import { useSesion } from "@/lib/sesion/almacen";

const clave = ["identidad", "perfil"] as const;

export function useMiPerfil() {
  return useQuery({ queryKey: clave, queryFn: async () => datos(await api.GET("/api/yo/perfil")) });
}

/** Tras cada cambio, el perfil en caché y el nombre/foto de la cabecera quedan al día. */
function useAlGuardar() {
  const qc = useQueryClient();
  const actualizarCuenta = useSesion((s) => s.actualizarCuenta);
  return (p: Esquemas["PerfilPublico"]) => {
    qc.setQueryData(clave, p);
    actualizarCuenta({ nombre: p.nombre, fotoUrl: p.fotoUrl });
  };
}

export function useGuardarPerfil() {
  const alGuardar = useAlGuardar();
  return useMutation({
    mutationFn: async (body: Esquemas["ActualizarPerfilRequest"]) => datos(await api.PUT("/api/yo/perfil", { body })),
    onSuccess: alGuardar,
  });
}

export function useFotoPerfil() {
  const alGuardar = useAlGuardar();
  return {
    subir: useMutation({
      mutationFn: async (foto: File) =>
        datos(await api.POST("/api/yo/foto", { body: { foto: "" }, bodySerializer: () => formulario({ foto }) })),
      onSuccess: alGuardar,
    }),
    quitar: useMutation({
      mutationFn: async () => datos(await api.DELETE("/api/yo/foto")),
      onSuccess: alGuardar,
    }),
  };
}

export function useCambiarPassword() {
  const abrir = useSesion((s) => s.abrir);
  return useMutation({
    mutationFn: async (body: Esquemas["CambiarPasswordRequest"]) => datos(await api.POST("/api/auth/password/cambiar", { body })),
    // El backend cierra las otras sesiones y entrega una nueva para este dispositivo.
    onSuccess: abrir,
  });
}
