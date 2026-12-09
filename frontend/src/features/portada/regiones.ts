import type { ClaveFoto } from "./fotos";

/**
 * Las regiones que presenta la portada, en el orden en que aparecen (titular giratorio, selector y mapa). Cada una tiene
 * su color de la paleta de tejidos (`fondo`, y `anillo` para las fotos que van encima), sus fotos (la primera es la
 * grande) y su punto en el mapa (coordenadas del SVG de `mapa-peru.tsx`). `slug` es el de la región en el catálogo: si
 * ya existe allí, la portada invita a ver sus lugares; si no, a ser de sus primeros anfitriones. Los textos viven en el
 * diccionario (`portada.regiones.lista`). Las clases van completas aquí para que Tailwind las encuentre.
 */
export const REGIONES = [
  { clave: "arequipa", slug: "arequipa", fondo: "bg-naranja-500", anillo: "ring-naranja-500", tinta: "text-chicha-950", fotos: ["arequipaSantaCatalina", "arequipaCondor", "arequipaMisti"], punto: [232, 393] },
  { clave: "lima", slug: "lima", fondo: "bg-chicha-500", anillo: "ring-chicha-500", tinta: "text-white", fotos: ["limaBarranco", "limaCeviche", "limaCostaVerde"], punto: [102, 289] },
  { clave: "cusco", slug: "cusco", fondo: "bg-violeta-500", anillo: "ring-violeta-500", tinta: "text-white", fotos: ["cuscoMachuPicchu", "cuscoVinicunca", "cuscoMaras"], punto: [222, 324] },
  { clave: "puno", slug: "puno", fondo: "bg-lago-500", anillo: "ring-lago-500", tinta: "text-white", fotos: ["punoTaquile", "punoLlachon", "punoAmantani"], punto: [268, 380] },
  { clave: "selva", slug: "loreto", fondo: "bg-selva-600", anillo: "ring-selva-600", tinta: "text-white", fotos: ["selvaRio", "selvaGuacamayos", "selvaRana"], punto: [192, 89] },
  { clave: "ancash", slug: "ancash", fondo: "bg-turquesa-400", anillo: "ring-turquesa-400", tinta: "text-chicha-950", fotos: ["ancashLaguna69", "ancashParon"], punto: [90, 228] },
  { clave: "ica", slug: "ica", fondo: "bg-inti-500", anillo: "ring-inti-500", tinta: "text-chicha-950", fotos: ["icaHuacachina", "icaParacas", "icaNazca"], punto: [133, 337] },
  { clave: "amazonas", slug: "amazonas", fondo: "bg-musgo-400", anillo: "ring-musgo-400", tinta: "text-chicha-950", fotos: ["amazonasKuelap", "amazonasGocta"], punto: [82, 149] },
] as const satisfies readonly { clave: string; slug: string; fondo: string; anillo: string; tinta: string; fotos: readonly ClaveFoto[]; punto: readonly [number, number] }[];

export type Region = (typeof REGIONES)[number];
export type ClaveRegion = Region["clave"];

/** El color de tejido de una región por su slug (el de la portada), o `null` si la portada no la presenta. */
export function colorDeRegion(slug: string | null | undefined): { fondo: string; tinta: string } | null {
  const r = REGIONES.find((x) => x.slug === slug);
  return r ? { fondo: r.fondo, tinta: r.tinta } : null;
}
