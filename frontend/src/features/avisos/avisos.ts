import type { Esquemas } from "@/lib/api/cliente";
import { interpolar } from "@/lib/formato";

export type Aviso = Esquemas["NotificacionDto"];
export type TipoAviso = Aviso["tipo"];

/** Texto del aviso en el idioma de la interfaz: el backend manda solo `tipo` + `contexto`. */
export function textoDeAviso(aviso: Pick<Aviso, "tipo" | "contexto">, plantillas: Record<TipoAviso, string>): string {
  return interpolar(plantillas[aviso.tipo], { contexto: aviso.contexto ?? "" });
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
      return aviso.referenciaId ? `/mensajes?c=${aviso.referenciaId}` : "/mensajes";
    case "RESENA_RECIBIDA":
      return `/anfitriones/${cuentaId}`;
  }
}
