import { Chip } from "@/components/ui/chip";
import type { Diccionario } from "@/i18n/diccionarios";
import type { EstadoSolicitud } from "./use-solicitudes";

const TONOS = { PENDIENTE: "acento", ACEPTADA: "exito", RECHAZADA: "error", CANCELADA: "neutro", COMPLETADA: "lago" } as const;

export function ChipEstado({ estado, textos }: { estado: EstadoSolicitud; textos: Diccionario["solicitudes"]["estados"] }) {
  return <Chip tono={TONOS[estado]}>{textos[estado]}</Chip>;
}
