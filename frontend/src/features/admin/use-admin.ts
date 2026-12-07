"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Esquemas } from "@/lib/api/cliente";
import { confirmar, datos } from "@/lib/api/errores";
import { formulario } from "@/lib/api/multipart";

export const clavesAdmin = {
  todo: ["admin"] as const,
  resumen: ["admin", "resumen"] as const,
  auditoria: (pagina: number) => ["admin", "auditoria", pagina] as const,
  usuarios: (f: FiltroUsuarios) => ["admin", "usuarios", f] as const,
  roles: ["admin", "roles"] as const,
  verificaciones: (estado: EstadoVerificacion, pagina: number) => ["admin", "verificaciones", estado, pagina] as const,
  reportes: (estado: EstadoReporte, pagina: number) => ["admin", "reportes", estado, pagina] as const,
  lugares: (f: FiltroLugaresAdmin) => ["admin", "lugares", f] as const,
  lugar: (id: string) => ["admin", "lugar", id] as const,
};

export type FiltroUsuarios = { texto?: string; rol?: string; estado?: string; pagina: number };
export type EstadoVerificacion = Esquemas["VerificacionAdmin"]["estado"];
export type EstadoReporte = Esquemas["ReporteAdmin"]["estado"];
export type AccionModeracion = Esquemas["ResolverReporteRequest"]["accion"];
export type FiltroLugaresAdmin = { texto?: string; estado?: "BORRADOR" | "PUBLICADO"; pagina: number };

/** Cualquier acción del admin cambia cifras del tablero: se invalida todo lo de "admin". */
function useInvalidarAdmin() {
  const qc = useQueryClient();
  return () => void qc.invalidateQueries({ queryKey: clavesAdmin.todo });
}

// ───────────── Tablero ─────────────

export function useResumenAdmin() {
  return useQuery({ queryKey: clavesAdmin.resumen, queryFn: async () => datos(await api.GET("/api/admin/resumen")) });
}

export function useAuditoria(pagina: number, tamano = 30) {
  return useQuery({
    queryKey: clavesAdmin.auditoria(pagina),
    queryFn: async () => datos(await api.GET("/api/admin/auditoria", { params: { query: { pagina, tamano } } })),
    placeholderData: keepPreviousData,
  });
}

export function useEstadoSistema() {
  return useQuery({ queryKey: ["admin", "sistema"], queryFn: async () => datos(await api.GET("/api/sistema/estado")) });
}

// ───────────── Usuarios ─────────────

export function useUsuariosAdmin(f: FiltroUsuarios) {
  return useQuery({
    queryKey: clavesAdmin.usuarios(f),
    queryFn: async () => datos(await api.GET("/api/admin/usuarios", { params: { query: { texto: f.texto || undefined, rol: f.rol || undefined, estado: f.estado || undefined, pagina: f.pagina, tamano: 20 } } })),
    placeholderData: keepPreviousData,
  });
}

export function useCatalogoRoles() {
  return useQuery({ queryKey: clavesAdmin.roles, queryFn: async () => datos(await api.GET("/api/admin/roles")), staleTime: 10 * 60_000 });
}

export function useAccionesUsuario() {
  const invalidar = useInvalidarAdmin();
  return {
    suspender: useMutation({
      mutationFn: async ({ id, motivo }: { id: string; motivo: string }) =>
        confirmar(await api.POST("/api/admin/usuarios/{id}/suspender", { params: { path: { id } }, body: { motivo } })),
      onSuccess: invalidar,
    }),
    reactivar: useMutation({
      mutationFn: async (id: string) => confirmar(await api.POST("/api/admin/usuarios/{id}/reactivar", { params: { path: { id } } })),
      onSuccess: invalidar,
    }),
    roles: useMutation({
      mutationFn: async ({ id, roles }: { id: string; roles: string[] }) =>
        confirmar(await api.PUT("/api/admin/usuarios/{id}/roles", { params: { path: { id } }, body: { roles } })),
      onSuccess: invalidar,
    }),
  };
}

// ───────────── Verificaciones ─────────────

export function useVerificaciones(estado: EstadoVerificacion, pagina: number) {
  return useQuery({
    queryKey: clavesAdmin.verificaciones(estado, pagina),
    queryFn: async () => datos(await api.GET("/api/admin/verificaciones", { params: { query: { estado, pagina, tamano: 10 } } })),
    placeholderData: keepPreviousData,
  });
}

/**
 * DNI o selfie: exigen el token, así que no sirven en un `<img src>`. Se descargan como blob
 * y se muestran con una URL local. Sin caché (gcTime 0): son datos sensibles.
 */
export function useDocumento(id: string, tipo: "dni" | "selfie", habilitado: boolean) {
  return useQuery({
    queryKey: ["admin", "documento", id, tipo],
    queryFn: async () => {
      const params = { path: { id } };
      const r = tipo === "dni"
        ? await api.GET("/api/admin/verificaciones/{id}/dni", { params, parseAs: "blob" })
        : await api.GET("/api/admin/verificaciones/{id}/selfie", { params, parseAs: "blob" });
      if (!r.response.ok || !(r.data instanceof Blob)) throw new Error(String(r.response.status));
      return r.data;
    },
    enabled: habilitado,
    gcTime: 0,
    staleTime: Infinity,
    retry: false,
  });
}

export function useAccionesVerificacion() {
  const invalidar = useInvalidarAdmin();
  return {
    aprobar: useMutation({
      mutationFn: async (id: string) => confirmar(await api.POST("/api/admin/verificaciones/{id}/aprobar", { params: { path: { id } } })),
      onSuccess: invalidar,
    }),
    rechazar: useMutation({
      mutationFn: async ({ id, observacion }: { id: string; observacion: string }) =>
        confirmar(await api.POST("/api/admin/verificaciones/{id}/rechazar", { params: { path: { id } }, body: { observacion } })),
      onSuccess: invalidar,
    }),
  };
}

// ───────────── Reportes ─────────────

export function useReportes(estado: EstadoReporte, pagina: number) {
  return useQuery({
    queryKey: clavesAdmin.reportes(estado, pagina),
    queryFn: async () => datos(await api.GET("/api/admin/reportes", { params: { query: { estado, pagina, tamano: 20 } } })),
    placeholderData: keepPreviousData,
  });
}

export function useResolverReporte() {
  const invalidar = useInvalidarAdmin();
  return useMutation({
    mutationFn: async ({ id, accion, nota }: { id: string; accion: AccionModeracion; nota?: string }) =>
      confirmar(await api.POST("/api/admin/reportes/{id}/resolver", { params: { path: { id } }, body: { accion, nota } })),
    onSuccess: invalidar,
  });
}

// ───────────── Lugares ─────────────

export function useLugaresAdmin(f: FiltroLugaresAdmin) {
  return useQuery({
    queryKey: clavesAdmin.lugares(f),
    queryFn: async () => datos(await api.GET("/api/admin/lugares", { params: { query: { texto: f.texto || undefined, estado: f.estado, pagina: f.pagina, tamano: 20 } } })),
    placeholderData: keepPreviousData,
  });
}

export function useLugarAdmin(id: string | null) {
  return useQuery({
    queryKey: clavesAdmin.lugar(id ?? ""),
    queryFn: async () => datos(await api.GET("/api/admin/lugares/{id}", { params: { path: { id: id ?? "" } } })),
    enabled: id !== null,
  });
}

export function useAccionesLugar() {
  const qc = useQueryClient();
  const alCambiar = (l: Esquemas["LugarDetalle"]) => {
    qc.setQueryData(clavesAdmin.lugar(l.id), l);
    void qc.invalidateQueries({ queryKey: ["admin", "lugares"] });
    void qc.invalidateQueries({ queryKey: clavesAdmin.resumen });
    void qc.invalidateQueries({ queryKey: ["publico", "lugares"] });
  };
  return {
    guardar: useMutation({
      mutationFn: async ({ id, body }: { id?: string; body: Esquemas["GuardarLugarRequest"] }) =>
        datos(id ? await api.PUT("/api/admin/lugares/{id}", { params: { path: { id } }, body }) : await api.POST("/api/admin/lugares", { body })),
      onSuccess: alCambiar,
    }),
    publicar: useMutation({
      mutationFn: async ({ id, publicar }: { id: string; publicar: boolean }) =>
        datos(publicar
          ? await api.POST("/api/admin/lugares/{id}/publicar", { params: { path: { id } } })
          : await api.POST("/api/admin/lugares/{id}/despublicar", { params: { path: { id } } })),
      onSuccess: alCambiar,
    }),
    eliminar: useMutation({
      mutationFn: async (id: string) => confirmar(await api.DELETE("/api/admin/lugares/{id}", { params: { path: { id } } })),
      onSuccess: () => {
        void qc.invalidateQueries({ queryKey: clavesAdmin.todo });
        void qc.invalidateQueries({ queryKey: ["publico", "lugares"] });
      },
    }),
    agregarFoto: useMutation({
      mutationFn: async ({ id, foto, credito }: { id: string; foto: File; credito?: string }) =>
        datos(await api.POST("/api/admin/lugares/{id}/fotos", { params: { path: { id }, query: { credito } }, body: { foto: "" }, bodySerializer: () => formulario({ foto }) })),
      onSuccess: alCambiar,
    }),
    quitarFoto: useMutation({
      mutationFn: async ({ id, fotoId }: { id: string; fotoId: string }) =>
        datos(await api.DELETE("/api/admin/lugares/{id}/fotos/{fotoId}", { params: { path: { id, fotoId } } })),
      onSuccess: alCambiar,
    }),
    ordenarFotos: useMutation({
      mutationFn: async ({ id, fotoIds }: { id: string; fotoIds: string[] }) =>
        datos(await api.PUT("/api/admin/lugares/{id}/fotos/orden", { params: { path: { id } }, body: { fotoIds } })),
      onSuccess: alCambiar,
    }),
    crearCiudad: useMutation({
      mutationFn: async (body: Esquemas["CrearCiudadRequest"]) => datos(await api.POST("/api/admin/ciudades", { body })),
      onSuccess: () => void qc.invalidateQueries({ queryKey: ["publico", "lugares", "regiones"] }),
    }),
  };
}
