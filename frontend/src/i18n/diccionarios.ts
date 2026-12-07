import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { esIdioma, type Idioma } from "./config";

/** El español es la referencia: los demás idiomas deben tener exactamente las mismas claves. */
export type Diccionario = typeof import("./diccionarios/es.json");

const diccionarios: Record<Idioma, () => Promise<Diccionario>> = {
  es: () => import("./diccionarios/es.json").then((m) => m.default),
  en: () => import("./diccionarios/en.json").then((m) => m.default),
};

/** Idioma de la ruta actual (/es/…, /en/…). Solo en Server Components. */
export async function idiomaActual(): Promise<Idioma> {
  const valor = await lang();
  if (!esIdioma(valor)) notFound();
  return valor;
}

/** Textos del idioma de la ruta actual. Solo en Server Components. */
export async function obtenerDiccionario(): Promise<Diccionario> {
  return diccionarios[await idiomaActual()]();
}
