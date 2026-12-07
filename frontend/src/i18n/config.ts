/** Idiomas soportados. El primero es el idioma por defecto. */
export const IDIOMAS = ["es", "en"] as const;
export type Idioma = (typeof IDIOMAS)[number];
export const IDIOMA_POR_DEFECTO: Idioma = "es";

export const esIdioma = (valor: string): valor is Idioma =>
  (IDIOMAS as readonly string[]).includes(valor);

/**
 * Elige el idioma a partir de la cabecera Accept-Language del navegador
 * (p. ej. "en-US,en;q=0.9,es;q=0.8" → "en"). Respeta el orden de preferencia (q).
 */
export function elegirIdioma(acceptLanguage: string | null | undefined): Idioma {
  if (!acceptLanguage) return IDIOMA_POR_DEFECTO;
  const preferidos = acceptLanguage
    .split(",")
    .map((parte) => {
      const [etiqueta, ...params] = parte.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { base: etiqueta.trim().toLowerCase().split("-")[0], q: q ? Number(q.trim().slice(2)) : 1 };
    })
    .filter((p) => p.base && !Number.isNaN(p.q))
    .sort((a, b) => b.q - a.q);
  return preferidos.map((p) => p.base).find(esIdioma) ?? IDIOMA_POR_DEFECTO;
}
