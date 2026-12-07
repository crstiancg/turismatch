"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/cliente";
import { datos } from "@/lib/api/errores";
import { tienePermiso, useSesion } from "@/lib/sesion/almacen";
import { clavesChat } from "./claves";

/** Solo para cuentas con chat (el rol ADMIN no lo tiene). */
export function useMensajesNoLeidos() {
  const puedeChatear = useSesion((s) => s.estado === "autenticado" && tienePermiso(s.cuenta, "chat:usar"));
  return useQuery({
    queryKey: clavesChat.noLeidos,
    queryFn: async () => datos(await api.GET("/api/conversaciones/no-leidos")).noLeidos,
    enabled: puedeChatear,
  });
}
