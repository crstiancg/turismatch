import { describe, expect, it } from "vitest";
import es from "@/i18n/diccionarios/es.json";
import en from "@/i18n/diccionarios/en.json";
import { CHAT_ACTIVO } from "@/lib/funciones";
import { agruparAvisos, destinoDeAviso, partesDeAviso, textoDeAviso, type TipoAviso } from "./avisos";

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

  it("el aviso de mensaje lleva a los planes mientras el chat está apagado", () => {
    expect(destinoDeAviso({ tipo: "MENSAJE_NUEVO", referenciaId: "c1" }, "yo")).toBe(CHAT_ACTIVO ? "/mensajes?c=c1" : "/planes");
    expect(destinoDeAviso({ tipo: "RESENA_RECIBIDA" }, "yo")).toBe("/anfitriones/yo");
  });
});

describe("partesDeAviso", () => {
  it("separa el contexto y le quita las comillas", () => {
    expect(partesDeAviso({ tipo: "SOLICITUD_ACEPTADA", contexto: "Kayak" }, es.avisos.tipos)).toEqual({
      antes: "¡Te aceptaron en ",
      resaltado: "Kayak",
      despues: "! Revisa la hora y el punto de encuentro.",
    });
    expect(partesDeAviso({ tipo: "SOLICITUD_ACEPTADA", contexto: "Kayak" }, en.avisos.tipos).resaltado).toBe("Kayak");
  });

  it("sin contexto deja el texto entero", () => {
    const partes = partesDeAviso({ tipo: "VERIFICACION_APROBADA" }, es.avisos.tipos);
    expect(partes.antes).toBe(es.avisos.tipos.VERIFICACION_APROBADA);
    expect(partes.resaltado).toBe("");
  });
});

describe("agruparAvisos", () => {
  it("pone los no leídos en «nuevos»", () => {
    const { nuevos, anteriores } = agruparAvisos([{ leida: true }, { leida: false }, { leida: true }]);
    expect(nuevos).toHaveLength(1);
    expect(anteriores).toHaveLength(2);
  });
});
