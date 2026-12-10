import { describe, expect, it } from "vitest";
import { enCelular } from "./tamano-foto";

describe("enCelular", () => {
  it("en pantallas de 2,5× o más pide dos tercios del ancho (tope de 2× en un celular de 3×)", () => {
    expect(enCelular(100)).toBe("(min-resolution: 2.5dppx) 67vw, 100vw");
  });

  it("redondea los anchos parciales", () => {
    expect(enCelular(33)).toBe("(min-resolution: 2.5dppx) 22vw, 33vw");
    expect(enCelular(50)).toBe("(min-resolution: 2.5dppx) 33vw, 50vw");
  });
});
