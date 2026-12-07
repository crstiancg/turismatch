import type { Idioma } from "@/i18n/config";

const LOCALES: Record<Idioma, string> = { es: "es-PE", en: "en-US" };
export const locale = (idioma: Idioma) => LOCALES[idioma];

/** Partes de una fecha en la zona del lugar, para el bloque de fecha de una experiencia: "mié", "9", "dic", "9:00 a. m.". */
export function partesFecha(iso: string, zona: string, idioma: Idioma): { diaSemana: string; dia: string; mes: string; hora: string } {
  const fecha = new Date(iso);
  const parte = (opciones: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale(idioma), { ...opciones, timeZone: zona }).format(fecha).replace(".", "").toLocaleLowerCase(locale(idioma));
  return {
    diaSemana: parte({ weekday: "short" }),
    dia: parte({ day: "numeric" }),
    mes: parte({ month: "short" }),
    hora: new Intl.DateTimeFormat(locale(idioma), { hour: "numeric", minute: "2-digit", timeZone: zona }).format(fecha),
  };
}

/** "3812 m": la altitud de un lugar, sin separador de miles (así se lee en los carteles de Puno). */
export function altitud(metros: number, idioma: Idioma): string {
  return `${new Intl.NumberFormat(locale(idioma), { maximumFractionDigits: 0, useGrouping: false }).format(metros)} m`;
}

/** "dom, 20 dic., 5:00 p. m." en la zona del lugar (la de la experiencia, no la del navegador). */
export function fechaHora(iso: string, zona: string, idioma: Idioma): string {
  return new Intl.DateTimeFormat(locale(idioma), {
    weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: zona,
  }).format(new Date(iso));
}

/** "20 de diciembre de 2026" */
export function fecha(iso: string, idioma: Idioma): string {
  return new Intl.DateTimeFormat(locale(idioma), { dateStyle: "long" }).format(new Date(iso));
}

/** "S/ 80.00" */
export function precio(pen: number, idioma: Idioma): string {
  return new Intl.NumberFormat(locale(idioma), { style: "currency", currency: "PEN" }).format(pen);
}

/** 240 → "4 h", 90 → "1 h 30 min", 45 → "45 min" */
export function duracion(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** Reemplaza `{clave}` por su valor: interpolar("Hola {nombre}", { nombre: "Ana" }). */
export function interpolar(plantilla: string, valores: Record<string, string | number>): string {
  return plantilla.replace(/\{(\w+)\}/g, (todo, clave: string) => (clave in valores ? String(valores[clave]) : todo));
}

/** Minutos que la zona va adelantada a UTC en ese instante (Lima: -300). */
function desfaseMinutos(zona: string, instante: Date): number {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: zona, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).formatToParts(instante).map((p) => [p.type, p.value]),
  );
  const comoUtc = Date.UTC(+partes.year, +partes.month - 1, +partes.day, +partes.hour, +partes.minute, +partes.second);
  return Math.round((comoUtc - instante.getTime()) / 60_000);
}

/** Valor de un `<input type="datetime-local">` leído en la zona del lugar → ISO en UTC. */
export function localAUtc(valor: string, zona: string): string {
  const supuesto = new Date(`${valor}:00Z`);
  return new Date(supuesto.getTime() - desfaseMinutos(zona, supuesto) * 60_000).toISOString();
}

/** ISO en UTC → valor para `<input type="datetime-local">` en la zona del lugar. */
export function utcALocal(iso: string, zona: string): string {
  const instante = new Date(iso);
  return new Date(instante.getTime() + desfaseMinutos(zona, instante) * 60_000).toISOString().slice(0, 16);
}

/** Iniciales para el avatar sin foto: "Ana Quispe" → "AQ". */
export function iniciales(nombre: string): string {
  return nombre.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");
}

/** "20 dic 2026, 17:05" en la zona del navegador (avisos, mensajes). */
export function momento(iso: string, idioma: Idioma): string {
  return new Intl.DateTimeFormat(locale(idioma), { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
}

/** "17:05" en la zona del navegador. */
export function hora(iso: string, idioma: Idioma): string {
  return new Intl.DateTimeFormat(locale(idioma), { timeStyle: "short" }).format(new Date(iso));
}

/** Texto de una clave que viene del backend (rol, acción…); si aún no tiene traducción, la clave. */
export const textoDe = (clave: string, textos: Readonly<Record<string, string>>): string => textos[clave] ?? clave;

/** "mañana", "en 3 días", "en 2 semanas": cuánto falta para algo (o cuánto pasó). */
export function relativo(iso: string, idioma: Idioma, ahora: number = Date.now()): string {
  const rtf = new Intl.RelativeTimeFormat(locale(idioma), { numeric: "auto" });
  const minutos = Math.round((new Date(iso).getTime() - ahora) / 60_000);
  const abs = Math.abs(minutos);
  if (abs < 60) return rtf.format(minutos, "minute");
  if (abs < 60 * 24) return rtf.format(Math.round(minutos / 60), "hour");
  if (abs < 60 * 24 * 14) return rtf.format(Math.round(minutos / (60 * 24)), "day");
  return rtf.format(Math.round(minutos / (60 * 24 * 7)), "week");
}
