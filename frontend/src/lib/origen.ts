import type { Idioma } from "@/i18n/config";

/**
 * Los departamentos del Perú (y el Callao), por slug: los mismos que valida el backend (`RegionesPeru`) y que usan
 * las regiones del catálogo de lugares. El nombre no se traduce.
 */
export const REGIONES_PERU: readonly { slug: string; nombre: string }[] = [
  { slug: "amazonas", nombre: "Amazonas" },
  { slug: "ancash", nombre: "Áncash" },
  { slug: "apurimac", nombre: "Apurímac" },
  { slug: "arequipa", nombre: "Arequipa" },
  { slug: "ayacucho", nombre: "Ayacucho" },
  { slug: "cajamarca", nombre: "Cajamarca" },
  { slug: "callao", nombre: "Callao" },
  { slug: "cusco", nombre: "Cusco" },
  { slug: "huancavelica", nombre: "Huancavelica" },
  { slug: "huanuco", nombre: "Huánuco" },
  { slug: "ica", nombre: "Ica" },
  { slug: "junin", nombre: "Junín" },
  { slug: "la-libertad", nombre: "La Libertad" },
  { slug: "lambayeque", nombre: "Lambayeque" },
  { slug: "lima", nombre: "Lima" },
  { slug: "loreto", nombre: "Loreto" },
  { slug: "madre-de-dios", nombre: "Madre de Dios" },
  { slug: "moquegua", nombre: "Moquegua" },
  { slug: "pasco", nombre: "Pasco" },
  { slug: "piura", nombre: "Piura" },
  { slug: "puno", nombre: "Puno" },
  { slug: "san-martin", nombre: "San Martín" },
  { slug: "tacna", nombre: "Tacna" },
  { slug: "tumbes", nombre: "Tumbes" },
  { slug: "ucayali", nombre: "Ucayali" },
];

/** Códigos ISO 3166-1 alfa-2 (los que acepta el backend), sin el Perú: ese se elige aparte. */
const CODIGOS_PAISES =
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(
    " ",
  );

/** Los países con su nombre en el idioma de la página, en orden alfabético. */
export function paises(idioma: Idioma): { codigo: string; nombre: string }[] {
  const nombres = new Intl.DisplayNames([idioma], { type: "region" });
  return CODIGOS_PAISES.map((codigo) => ({ codigo, nombre: nombres.of(codigo) ?? codigo })).sort((a, b) =>
    a.nombre.localeCompare(b.nombre, idioma),
  );
}
