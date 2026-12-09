import type { Esquemas } from "@/lib/api/cliente";

type Integrante = Esquemas["IntegranteSalida"];
type Persona = Esquemas["PersonaResumen"];

/** Un cupo de la salida: lo ocupa alguien, un acompañante de alguien, o está libre. */
export type Asiento =
  | { tipo: "persona"; persona: Persona; color: number; soyYo: boolean }
  | { tipo: "acompanante"; de: Persona; color: number }
  | { tipo: "libre" };

/**
 * Hasta cuántos cupos se dibujan uno por uno; si hay más, los libres se resumen en un "+N". Con 7 más el "+N", entran
 * en una sola fila del panel (24 rem) y del celular.
 */
export const MAXIMO_DIBUJADOS = 7;

/**
 * Los cupos de la salida en orden: cada persona que va y sus acompañantes (con el mismo color), y luego los libres.
 * Si son más de {@link MAXIMO_DIBUJADOS}, se recortan los libres y se devuelve cuántos quedaron sin dibujar.
 */
export function armarAsientos(van: Integrante[], cuposTotales: number, yoId?: string): { asientos: Asiento[]; libresOcultos: number } {
  const ocupados: Asiento[] = van.flatMap((v, color) => [
    { tipo: "persona", persona: v.persona, color, soyYo: v.persona.id === yoId } as const,
    ...Array.from({ length: Math.max(v.personas - 1, 0) }, () => ({ tipo: "acompanante", de: v.persona, color }) as const),
  ]);
  const libres = Math.max(cuposTotales - ocupados.length, 0);
  const caben = Math.max(MAXIMO_DIBUJADOS - ocupados.length, 0);
  const dibujados = Math.min(libres, caben);
  return {
    asientos: [...ocupados, ...Array.from({ length: dibujados }, () => ({ tipo: "libre" }) as const)],
    libresOcultos: libres - dibujados,
  };
}

/** "Diego, Ana y tú": nombres de pila, con "tú" al final si la persona que mira ya va. */
export function nombresQueVan(van: Integrante[], tu: string, locale: string, yoId?: string): string {
  const otros = van.filter((v) => v.persona.id !== yoId).map((v) => v.persona.nombre.split(/\s+/)[0]);
  const nombres = van.some((v) => v.persona.id === yoId) ? [...otros, tu] : otros;
  return new Intl.ListFormat(locale, { type: "conjunction" }).format(nombres);
}
