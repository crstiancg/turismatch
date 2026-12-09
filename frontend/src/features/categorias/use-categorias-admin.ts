"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Esquemas } from "@/lib/api/cliente";
import { datos } from "@/lib/api/errores";
import { formulario } from "@/lib/api/multipart";
import { clavesCategorias } from "./use-categorias";

/** Todas las categorías, también las escondidas (panel admin). */
export function useCategoriasAdmin() {
  return useQuery({ queryKey: clavesCategorias.admin, queryFn: async () => datos(await api.GET("/api/admin/categorias")) });
}

/** Crear, editar y cambiar la foto. Al terminar se refrescan la lista del panel y la pública. */
export function useAccionesCategoria() {
  const qc = useQueryClient();
  const refrescar = () => {
    void qc.invalidateQueries({ queryKey: clavesCategorias.admin });
    void qc.invalidateQueries({ queryKey: clavesCategorias.activas });
  };
  return {
    guardar: useMutation({
      mutationFn: async ({ codigo, body }: { codigo?: string; body: Esquemas["GuardarCategoriaRequest"] }) =>
        codigo
          ? datos(await api.PUT("/api/admin/categorias/{codigo}", { params: { path: { codigo } }, body }))
          : datos(await api.POST("/api/admin/categorias", { body })),
      onSuccess: refrescar,
    }),
    subirFoto: useMutation({
      mutationFn: async ({ codigo, foto }: { codigo: string; foto: File }) =>
        datos(
          await api.POST("/api/admin/categorias/{codigo}/foto", {
            params: { path: { codigo } },
            body: { foto: "" },
            bodySerializer: () => formulario({ foto }),
          }),
        ),
      onSuccess: refrescar,
    }),
    quitarFoto: useMutation({
      mutationFn: async (codigo: string) => datos(await api.DELETE("/api/admin/categorias/{codigo}/foto", { params: { path: { codigo } } })),
      onSuccess: refrescar,
    }),
  };
}
