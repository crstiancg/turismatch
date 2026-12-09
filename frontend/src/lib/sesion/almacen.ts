import { create } from "zustand";
import type { components } from "@/lib/api/esquema";

export type CuentaActual = components["schemas"]["CuentaActual"];
type SesionResponse = components["schemas"]["SesionResponse"];

type Estado = {
  /** `iniciando` hasta saber si la cookie de refresco abre una sesión. */
  estado: "iniciando" | "anonimo" | "autenticado";
  /** Access token: solo en memoria, nunca en localStorage. */
  token: string | null;
  cuenta: CuentaActual | null;
  abrir: (sesion: SesionResponse) => void;
  actualizarCuenta: (cambios: Partial<Pick<CuentaActual, "nombre" | "fotoUrl" | "bienvenidaPendiente">>) => void;
  quedarAnonimo: () => void;
};

export const useSesion = create<Estado>()((set) => ({
  estado: "iniciando",
  token: null,
  cuenta: null,
  abrir: (s) => set({ estado: "autenticado", token: s.accessToken, cuenta: s.cuenta }),
  actualizarCuenta: (cambios) => set((e) => (e.cuenta ? { cuenta: { ...e.cuenta, ...cambios } } : e)),
  quedarAnonimo: () => set({ estado: "anonimo", token: null, cuenta: null }),
}));

export const tieneRol = (cuenta: CuentaActual | null, rol: string) => cuenta?.roles.includes(rol) ?? false;
export const tienePermiso = (cuenta: CuentaActual | null, permiso: string) => cuenta?.permisos.includes(permiso) ?? false;
