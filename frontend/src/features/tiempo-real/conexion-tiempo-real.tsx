"use client";

import { useEffect } from "react";
import { Client } from "@stomp/stompjs";
import { useQueryClient, type InfiniteData, type QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { clavesAvisos } from "@/features/avisos/use-avisos";
import { textoDeAviso, type Aviso } from "@/features/avisos/avisos";
import { clavesChat } from "@/features/chat/claves";
import type { Diccionario } from "@/i18n/diccionarios";
import { renovarSesion, type Esquemas } from "@/lib/api/cliente";
import { useSesion } from "@/lib/sesion/almacen";

/** El WebSocket va directo al backend (no pasa por el rewrite de Next). */
const URL_WS = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8080/ws";

const mensajeSchema = z.object({
  id: z.string(), conversacionId: z.string(), autorId: z.string(), texto: z.string(), enviadoEn: z.string(),
}) satisfies z.ZodType<Esquemas["MensajeDto"]>;

const avisoSchema = z.object({
  id: z.string(),
  tipo: z.enum([
    "BIENVENIDA", "VERIFICACION_APROBADA", "VERIFICACION_RECHAZADA", "SOLICITUD_RECIBIDA", "SOLICITUD_ACEPTADA",
    "SOLICITUD_RECHAZADA", "SOLICITUD_CANCELADA_POR_VIAJERO", "SOLICITUD_CANCELADA_POR_OFERTA", "SOLICITUD_COMPLETADA",
    "MENSAJE_NUEVO", "RESENA_RECIBIDA",
  ]),
  referenciaId: z.string().optional().nullable().transform((v) => v ?? undefined),
  contexto: z.string().optional().nullable().transform((v) => v ?? undefined),
  leida: z.boolean(),
  creadaEn: z.string(),
}) satisfies z.ZodType<Aviso, unknown>;

function leer<T>(schema: z.ZodType<T, unknown>, cuerpo: string): T | null {
  try {
    const r = schema.safeParse(JSON.parse(cuerpo));
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}

/** Mensaje en vivo: se agrega a la conversación abierta (sin duplicar) y se refrescan bandeja y contador. */
function alRecibirMensaje(qc: QueryClient, m: Esquemas["MensajeDto"]) {
  qc.setQueryData<InfiniteData<Esquemas["MensajeDto"][]>>(clavesChat.mensajes(m.conversacionId), (previo) => {
    if (!previo || previo.pages.some((p) => p.some((x) => x.id === m.id))) return previo;
    const [primera = [], ...resto] = previo.pages;
    return { ...previo, pages: [[m, ...primera], ...resto] };
  });
  void qc.invalidateQueries({ queryKey: clavesChat.bandeja });
  void qc.invalidateQueries({ queryKey: clavesChat.noLeidos });
}

/** Una conexión STOMP por pestaña mientras haya sesión: mensajes del chat y avisos en vivo. */
export function ConexionTiempoReal({ plantillas }: { plantillas: Diccionario["avisos"]["tipos"] }) {
  const conSesion = useSesion((s) => s.estado === "autenticado");
  const qc = useQueryClient();

  useEffect(() => {
    if (!conSesion) return;
    const cliente = new Client({
      brokerURL: URL_WS,
      reconnectDelay: 5_000,
      heartbeatIncoming: 20_000,
      heartbeatOutgoing: 20_000,
      // Token vigente en cada (re)conexión: el servidor solo lo revisa en el CONNECT.
      beforeConnect: async () => {
        cliente.connectHeaders = { Authorization: `Bearer ${useSesion.getState().token ?? ""}` };
      },
      onConnect: () => {
        cliente.subscribe("/user/queue/mensajes", (f) => {
          const m = leer(mensajeSchema, f.body);
          if (m) alRecibirMensaje(qc, m);
        });
        cliente.subscribe("/user/queue/notificaciones", (f) => {
          const aviso = leer(avisoSchema, f.body);
          if (!aviso) return;
          void qc.invalidateQueries({ queryKey: clavesAvisos.todo });
          // Aprobado como anfitrión: la sesión trae los roles nuevos y aparece el panel.
          if (aviso.tipo === "VERIFICACION_APROBADA") void renovarSesion();
          // Los avisos de mensajes no interrumpen: ya se ve el contador del chat.
          if (aviso.tipo !== "MENSAJE_NUEVO") toast(textoDeAviso(aviso, plantillas));
        });
      },
      // CONNECT rechazado (token vencido): se renueva y la reconexión automática usa el nuevo.
      onStompError: () => void renovarSesion(),
    });
    cliente.activate();
    return () => void cliente.deactivate();
  }, [conSesion, qc, plantillas]);

  return null;
}
