import { describe, expect, it } from "vitest";
import es from "@/i18n/diccionarios/es.json";
import en from "@/i18n/diccionarios/en.json";
import { destinoDeAviso, textoDeAviso, type TipoAviso } from "./avisos";

const TIPOS: TipoAviso[] = [
  "BIENVENIDA", "VERIFICACION_APROBADA", "VERIFICACION_RECHAZADA", "SOLICITUD_RECIBIDA", "SOLICITUD_ACEPTADA",
  "SOLICITUD_RECHAZADA", "SOLICITUD_CANCELADA_POR_VIAJERO", "SOLICITUD_CANCELADA_POR_OFERTA", "SOLICITUD_COMPLETADA",
  "MENSAJE_NUEVO", "RESENA_RECIBIDA",
];

describe("avisos", () => {
  it("cada tipo tiene texto en los dos idiomas, sin llaves sin reemplazar", () => {
    for (const tipo of TIPOS) {
      for (const plantillas of [es.avisos.tipos, en.avisos.tipos]) {
        const texto = textoDeAviso({ tipo, contexto: "Tejidos de Taquile" }, plantillas);
        expect(texto.length).toBeGreaterThan(0);
        expect(texto).not.toMatch(/\{\w+\}/);
      }
    }
  });

  it("el aviso de mensaje abre su conversación", () => {
    expect(destinoDeAviso({ tipo: "MENSAJE_NUEVO", referenciaId: "c1" }, "yo")).toBe("/mensajes?c=c1");
    expect(destinoDeAviso({ tipo: "RESENA_RECIBIDA" }, "yo")).toBe("/anfitriones/yo");
  });
});
