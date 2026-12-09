import type { Esquemas } from "@/lib/api/cliente";
import { REGIONES_PERU } from "@/lib/origen";

/**
 * Las reglas de la solicitud para ser anfitrión, iguales a las del backend (`EnviarSolicitudRequest` y
 * `VerificacionService`): se revisan aquí para avisar en cada paso, y el backend vuelve a revisarlas al enviar.
 */
export type TipoDocumento = Esquemas["EnviarSolicitudRequest"]["tipoDocumento"];
export const TIPOS_DOCUMENTO: readonly TipoDocumento[] = ["DNI", "CE", "PASAPORTE"];

export type DatosPersonales = {
  nombres: string;
  apellidos: string;
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  /** AAAA-MM-DD, como lo da `<input type="date">` */
  fechaNacimiento: string;
  celular: string;
  region: string;
  ciudad: string;
};

export type SobreSalidas = { categorias: string[]; motivo: string };
export type Presentacion = { presentacion: string; idiomas: string[] };
export type Fotos = { dni: File | null; selfie: File | null };

export const EDAD_MINIMA = 18;
export const MAXIMO_CATEGORIAS = 6;
export const TEXTO_MINIMO = 30;
export const TEXTO_MAXIMO = 1000;
const NOMBRE_MAXIMO = 80;

const FORMATO: Record<TipoDocumento, RegExp> = { DNI: /^\d{8}$/, CE: /^\d{9,12}$/, PASAPORTE: /^[A-Z0-9]{6,12}$/ };
const CELULAR = /^\+?[0-9 ]{9,18}$/;

/** Por qué no pasa un campo; la pantalla lo traduce con sus textos. */
export type MotivoError =
  | "falta"
  | "largo"
  | "nombre"
  | "nombreCorto"
  | "documentoDNI"
  | "documentoCE"
  | "documentoPASAPORTE"
  | "fecha"
  | "menorDeEdad"
  | "celular"
  | "textoCorto"
  | "pocasCategorias";

export type Errores<T> = Partial<Record<keyof T, MotivoError>>;

/**
 * Filtros de escritura: lo que no corresponde ni siquiera entra al campo. DNI y carné, solo números y con su largo
 * máximo; pasaporte, letras y números en mayúsculas.
 */
const LARGO_DOCUMENTO: Record<TipoDocumento, number> = { DNI: 8, CE: 12, PASAPORTE: 12 };
export function soloDocumento(tipo: TipoDocumento, valor: string): string {
  const limpio = tipo === "PASAPORTE" ? valor.toUpperCase().replace(/[^A-Z0-9]/g, "") : valor.replace(/\D/g, "");
  return limpio.slice(0, LARGO_DOCUMENTO[tipo]);
}

/** Celular: números y espacios, con un "+" solo al inicio. */
export const soloCelular = (valor: string) => valor.replace(/[^\d+ ]/g, "").replace(/(?!^)\+/g, "").slice(0, 18);

/** Nombres, apellidos y ciudad: letras (con tildes y ñ), espacios, apóstrofo, punto y guion. Sin números. */
export const soloNombre = (valor: string) => valor.replace(/[^\p{L}\s'.-]/gu, "").replace(/\s{2,}/g, " ").slice(0, NOMBRE_MAXIMO);

/** El número sin espacios, puntos ni guiones, en mayúsculas (como lo guarda el backend). */
export const limpiarDocumento = (numero: string) => numero.replace(/[\s.-]/g, "").toUpperCase();

/** Años cumplidos a la fecha `hoy`; `null` si la fecha no es válida. */
export function edad(fechaNacimiento: string, hoy: Date): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaNacimiento);
  if (!m) return null;
  const [anio, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
  let anios = hoy.getFullYear() - anio;
  if (hoy.getMonth() + 1 < mes || (hoy.getMonth() + 1 === mes && hoy.getDate() < dia)) anios--;
  return anios;
}

export function validarDatos(d: DatosPersonales, hoy: Date): Errores<DatosPersonales> {
  const e: Errores<DatosPersonales> = {};
  e.nombres = revisarNombre(d.nombres);
  e.apellidos = revisarNombre(d.apellidos);
  if (!d.numeroDocumento.trim()) e.numeroDocumento = "falta";
  else if (!FORMATO[d.tipoDocumento].test(limpiarDocumento(d.numeroDocumento))) e.numeroDocumento = `documento${d.tipoDocumento}`;
  const anios = edad(d.fechaNacimiento, hoy);
  if (!d.fechaNacimiento) e.fechaNacimiento = "falta";
  else if (anios === null || anios < 0 || anios > 110) e.fechaNacimiento = "fecha";
  else if (anios < EDAD_MINIMA) e.fechaNacimiento = "menorDeEdad";
  if (!d.celular.trim()) e.celular = "falta";
  else if (!CELULAR.test(d.celular.trim())) e.celular = "celular";
  if (!REGIONES_PERU.some((r) => r.slug === d.region)) e.region = "falta";
  e.ciudad = revisarNombre(d.ciudad);
  return sinVacios(e);
}

const LETRAS = /\p{L}/gu;
function revisarNombre(valor: string): MotivoError | undefined {
  if (!valor.trim()) return "falta";
  if (valor.length > NOMBRE_MAXIMO) return "largo";
  if (/\d/.test(valor)) return "nombre";
  if ((valor.match(LETRAS)?.length ?? 0) < 2) return "nombreCorto";
  return undefined;
}

const sinVacios = <T>(e: Errores<T>): Errores<T> => {
  for (const k in e) if (e[k] === undefined) delete e[k];
  return e;
};

const textoValido = (t: string) => t.trim().length >= TEXTO_MINIMO && t.length <= TEXTO_MAXIMO;

export function validarSalidas(s: SobreSalidas): Errores<SobreSalidas> {
  const e: Errores<SobreSalidas> = {};
  if (s.categorias.length === 0) e.categorias = "pocasCategorias";
  if (!textoValido(s.motivo)) e.motivo = s.motivo.trim() ? "textoCorto" : "falta";
  return e;
}

export function validarPresentacion(p: Presentacion): Errores<Presentacion> {
  const e: Errores<Presentacion> = {};
  if (!textoValido(p.presentacion)) e.presentacion = p.presentacion.trim() ? "textoCorto" : "falta";
  if (p.idiomas.length === 0) e.idiomas = "falta";
  return e;
}

export function validarFotos(f: Fotos): Errores<Fotos> {
  const e: Errores<Fotos> = {};
  if (!f.dni) e.dni = "falta";
  if (!f.selfie) e.selfie = "falta";
  return e;
}

/** En qué paso está cada campo: si el backend rechaza uno, el flujo vuelve a ese paso. */
const PASO_DE_CAMPO: Record<string, number> = {
  nombres: 0,
  apellidos: 0,
  tipoDocumento: 0,
  numeroDocumento: 0,
  fechaNacimiento: 0,
  celular: 0,
  region: 0,
  ciudad: 0,
  categorias: 1,
  motivo: 1,
  presentacion: 2,
  idiomas: 2,
  dni: 3,
  selfie: 3,
};

/** El primer paso con un campo rechazado; `null` si ninguno es conocido. */
export function primerPasoConError(campos: readonly string[]): number | null {
  const pasos = campos.map((c) => PASO_DE_CAMPO[c]).filter((p) => p !== undefined);
  return pasos.length > 0 ? Math.min(...pasos) : null;
}
