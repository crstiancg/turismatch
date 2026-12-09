import { describe, expect, it } from "vitest";
import { decidirPuerta, esVistaPreviaPublica } from "./puerta";

describe("esVistaPreviaPublica", () => {
  it("solo el detalle de una salida se ve sin cuenta", () => {
    expect(esVistaPreviaPublica("/es/ofertas/123e4567")).toBe(true);
    expect(esVistaPreviaPublica("/en/ofertas/123e4567/")).toBe(true);
    expect(esVistaPreviaPublica("/es/ofertas")).toBe(false);
    expect(esVistaPreviaPublica("/es/ofertas/123/editar")).toBe(false);
    expect(esVistaPreviaPublica("/es/inicio")).toBe(false);
    expect(esVistaPreviaPublica("/fr/ofertas/1")).toBe(false);
  });
});

describe("decidirPuerta", () => {
  it("espera mientras no sabe si hay sesión", () => {
    expect(decidirPuerta("iniciando", false, "/es/inicio")).toBe("esperar");
  });

  it("sin cuenta manda a ingresar, salvo la vista previa de una salida", () => {
    expect(decidirPuerta("anonimo", false, "/es/inicio")).toBe("ingresar");
    expect(decidirPuerta("anonimo", false, "/es/ofertas/abc")).toBe("vista-previa");
  });

  it("con cuenta pasa, salvo que le falten las preguntas de bienvenida", () => {
    expect(decidirPuerta("autenticado", false, "/es/inicio")).toBe("pasar");
    expect(decidirPuerta("autenticado", true, "/es/ofertas/abc")).toBe("bienvenida");
  });
});
