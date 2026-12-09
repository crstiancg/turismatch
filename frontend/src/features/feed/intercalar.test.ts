import { describe, expect, it } from "vitest";
import { intercalar } from "./intercalar";

const tipos = (l: { tipo: string }[]) => l.map((e) => (e.tipo === "salida" ? "S" : "P")).join("");

describe("intercalar", () => {
  it("pone una publicación cada dos salidas", () => {
    expect(tipos(intercalar([1, 2, 3, 4, 5], ["a", "b", "c"], false))).toBe("SSPSSPS");
  });

  it("guarda las publicaciones que sobran mientras falten salidas por cargar", () => {
    expect(tipos(intercalar([1, 2], ["a", "b", "c"], false))).toBe("SSP");
  });

  it("cuando ya no hay más salidas, las publicaciones que sobran van al final", () => {
    expect(tipos(intercalar([1, 2], ["a", "b", "c"], true))).toBe("SSPPP");
  });

  it("sin salidas, muestra solo publicaciones (si ya se sabe que no hay salidas)", () => {
    expect(tipos(intercalar([], ["a", "b"], true))).toBe("PP");
    expect(tipos(intercalar([], ["a", "b"], false))).toBe("");
  });

  it("respeta el orden de cada lista", () => {
    const l = intercalar([1, 2, 3, 4], ["a", "b"], true);
    expect(l.map((e) => (e.tipo === "salida" ? e.salida : e.publicacion))).toEqual([1, 2, "a", 3, 4, "b"]);
  });
});
