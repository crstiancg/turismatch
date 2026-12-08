import { describe, expect, it } from "vitest";
import { conParametro } from "./url";

describe("conParametro", () => {
  it("agrega el parámetro sin tocar los demás", () => {
    expect(conParametro("/es/anfitriones/1", "?ver=resenas", "p", "abc")).toBe("/es/anfitriones/1?ver=resenas&p=abc");
  });

  it("reemplaza el valor si ya estaba", () => {
    expect(conParametro("/es/anfitriones/1", "?p=viejo", "p", "nuevo")).toBe("/es/anfitriones/1?p=nuevo");
  });

  it("con null o vacío lo quita, y sin parámetros no deja el signo de pregunta", () => {
    expect(conParametro("/es/anfitriones/1", "?p=abc", "p", null)).toBe("/es/anfitriones/1");
    expect(conParametro("/es/anfitriones/1", "?p=abc&ver=resenas", "p", "")).toBe("/es/anfitriones/1?ver=resenas");
  });
});
