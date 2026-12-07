import { describe, expect, it } from "vitest";
import { elegirIdioma } from "./config";

describe("elegirIdioma", () => {
  it("usa español si el navegador no dice nada", () => {
    expect(elegirIdioma(null)).toBe("es");
  });

  it("toma el idioma soportado de mayor preferencia", () => {
    expect(elegirIdioma("en-US,en;q=0.9,es;q=0.8")).toBe("en");
    expect(elegirIdioma("fr-FR,fr;q=0.9,es;q=0.8,en;q=0.7")).toBe("es");
  });

  it("respeta el peso q aunque el orden sea otro", () => {
    expect(elegirIdioma("es;q=0.5,en;q=0.9")).toBe("en");
  });

  it("cae al español si ningún idioma está soportado", () => {
    expect(elegirIdioma("de-DE,fr;q=0.8")).toBe("es");
  });
});
