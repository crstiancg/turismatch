import { IDIOMAS } from "@/i18n/config";

/**
 * Regla de acceso (ADR-0016): sin cuenta solo se ve la portada. La única excepción es la vista previa de una salida
 * (`/es/ofertas/<id>`), para que un enlace compartido por WhatsApp muestre la foto y el título antes de pedir la cuenta.
 */
export function esVistaPreviaPublica(camino: string) {
  return IDIOMAS.some((i) => new RegExp(`^/${i}/ofertas/[^/]+/?$`).test(camino));
}

export type DecisionPuerta = "esperar" | "ingresar" | "bienvenida" | "vista-previa" | "pasar";

/** Qué hacer con quien entra a la app, según su sesión y la página que pidió. */
export function decidirPuerta(
  estado: "iniciando" | "anonimo" | "autenticado",
  bienvenidaPendiente: boolean,
  camino: string,
): DecisionPuerta {
  if (estado === "iniciando") return "esperar";
  if (estado === "anonimo") return esVistaPreviaPublica(camino) ? "vista-previa" : "ingresar";
  return bienvenidaPendiente ? "bienvenida" : "pasar";
}
