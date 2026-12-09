import type { Esquemas } from "@/lib/api/cliente";
import { interpolar } from "@/lib/formato";
import { CHAT_ACTIVO } from "@/lib/funciones";

export type Aviso = Esquemas["NotificacionDto"];
export type TipoAviso = Aviso["tipo"];

/** Texto del aviso en el idioma de la interfaz: el backend manda solo `tipo` + `contexto`. */
export function textoDeAviso(aviso: Pick<Aviso, "tipo" | "contexto">, plantillas: Record<TipoAviso, string>): string {
  return interpolar(plantillas[aviso.tipo], { contexto: aviso.contexto ?? "" });
}

/** El texto del aviso partido alrededor de su contexto, para resaltarlo (sin las comillas, que reemplaza la negrita). */
export function partesDeAviso(
  aviso: Pick<Aviso, "tipo" | "contexto">,
  plantillas: Record<TipoAviso, string>,
): { antes: string; resaltado: string; despues: string } {
  const plantilla = plantillas[aviso.tipo];
  const hueco = /[«“"]?\{contexto\}[»”"]?/.exec(plantilla);
  if (!hueco || !aviso.contexto) return { antes: textoDeAviso(aviso, plantillas), resaltado: "", despues: "" };
  return { antes: plantilla.slice(0, hueco.index), resaltado: aviso.contexto, despues: plantilla.slice(hueco.index + hueco[0].length) };
}

/** Los no leídos primero ("Nuevos") y luego el resto ("Anteriores"), cada grupo en el orden en que llegaron. */
export function agruparAvisos<T extends Pick<Aviso, "leida">>(avisos: T[]): { nuevos: T[]; anteriores: T[] } {
  return { nuevos: avisos.filter((a) => !a.leida), anteriores: avisos.filter((a) => a.leida) };
}

/** A dónde lleva cada aviso (ruta sin el idioma). */
export function destinoDeAviso(aviso: Pick<Aviso, "tipo" | "referenciaId">, cuentaId: string): string {
  switch (aviso.tipo) {
    case "BIENVENIDA":
      return "/lugares";
    case "VERIFICACION_APROBADA":
      return "/anfitrion";
    case "VERIFICACION_RECHAZADA":
      return "/anfitrion/verificacion";
    case "SOLICITUD_RECIBIDA":
    case "SOLICITUD_CANCELADA_POR_VIAJERO":
      return "/anfitrion/solicitudes";
    case "SOLICITUD_ACEPTADA":
    case "SOLICITUD_RECHAZADA":
    case "SOLICITUD_CANCELADA_POR_OFERTA":
    case "SOLICITUD_COMPLETADA":
      return "/planes";
    case "MENSAJE_NUEVO":
      // Con el chat apagado, los avisos viejos de mensajes llevan a los planes, donde está la salida.
      if (!CHAT_ACTIVO) return "/planes";
      return aviso.referenciaId ? `/mensajes?c=${aviso.referenciaId}` : "/mensajes";
    case "RESENA_RECIBIDA":
      return `/anfitriones/${cuentaId}`;
  }
}
