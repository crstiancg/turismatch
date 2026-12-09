import type { Esquemas } from "@/lib/api/cliente";

type Solicitud = Esquemas["SolicitudVista"];

const fin = (s: Solicitud) => new Date(s.oferta.inicio).getTime() + s.oferta.duracionMin * 60_000;

/**
 * Las salidas del perfil propio: las próximas (aceptadas o pendientes que aún no terminan, de la más cercana a la más
 * lejana) y a las que fue (completadas, o aceptadas que ya terminaron; de la más reciente a la más vieja).
 */
export function repartirSalidas(solicitudes: readonly Solicitud[], ahora: number): { proximas: Solicitud[]; fuiste: Solicitud[] } {
  const proximas = solicitudes.filter((s) => (s.estado === "ACEPTADA" || s.estado === "PENDIENTE") && fin(s) >= ahora);
  const fuiste = solicitudes.filter((s) => s.estado === "COMPLETADA" || (s.estado === "ACEPTADA" && fin(s) < ahora));
  const inicio = (s: Solicitud) => new Date(s.oferta.inicio).getTime();
  return {
    proximas: proximas.toSorted((a, b) => inicio(a) - inicio(b)),
    fuiste: fuiste.toSorted((a, b) => inicio(b) - inicio(a)),
  };
}
