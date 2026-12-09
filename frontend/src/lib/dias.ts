/**
 * Días para los filtros de fecha, en la hora del navegador. Un día se guarda en la URL como "AAAA-MM-DD" y se convierte
 * en un rango [inicio, fin] para el backend.
 */

export type Rango = { desde: string; hasta: string };

const dosDigitos = (n: number) => String(n).padStart(2, "0");

/** "2026-12-09" para la fecha local de `d`. */
export function claveDia(d: Date): string {
  return `${d.getFullYear()}-${dosDigitos(d.getMonth() + 1)}-${dosDigitos(d.getDate())}`;
}

/** La fecha local (a medianoche) de una clave "AAAA-MM-DD"; `null` si no es válida. */
export function desdeClave(clave: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clave);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return claveDia(d) === clave ? d : null;
}

function sumarDias(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/** Hoy y los `cuantos - 1` días siguientes, a medianoche. */
export function proximosDias(hoy: Date, cuantos: number): Date[] {
  return Array.from({ length: cuantos }, (_, i) => sumarDias(hoy, i));
}

/** Del inicio al final de ese día. */
export function rangoDelDia(dia: Date): Rango {
  const inicio = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate());
  return { desde: inicio.toISOString(), hasta: new Date(sumarDias(inicio, 1).getTime() - 1).toISOString() };
}

/**
 * Este fin de semana: el sábado y el domingo próximos. Si hoy ya es sábado o domingo, este mismo (lo que ya pasó lo
 * descarta el backend, que nunca muestra salidas que ya empezaron).
 */
export function rangoFinde(hoy: Date): Rango {
  const diaSemana = hoy.getDay();
  const sabado = sumarDias(hoy, diaSemana === 0 ? -1 : 6 - diaSemana);
  return { desde: rangoDelDia(sabado).desde, hasta: rangoDelDia(sumarDias(sabado, 1)).hasta };
}
