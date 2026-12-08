import { describe, expect, it } from "vitest";
import { caminoInicial } from "./portada";

const nuevo = { conoce: false, verPortada: false, idiomaPreferido: "es" } as const;
const conocido = { ...nuevo, conoce: true };

describe("caminoInicial", () => {
  it("muestra la portada a quien llega por primera vez", () => {
    expect(caminoInicial("/es", nuevo)).toBeNull();
    expect(caminoInicial("/", nuevo)).toBe("/es");
  });

  it("lleva directo al inicio a quien ya conoce el sitio", () => {
    expect(caminoInicial("/es", conocido)).toBe("/es/inicio");
    expect(caminoInicial("/", { ...conocido, idiomaPreferido: "en" })).toBe("/en/inicio");
  });

  it("muestra la portada si se pide con ?portada", () => {
    expect(caminoInicial("/es", { ...conocido, verPortada: true })).toBeNull();
  });

  it("no toca las demás páginas, salvo para agregarles el idioma", () => {
    expect(caminoInicial("/es/lugares", conocido)).toBeNull();
    expect(caminoInicial("/en/inicio", nuevo)).toBeNull();
    expect(caminoInicial("/lugares", { ...nuevo, idiomaPreferido: "en" })).toBe("/en/lugares");
    expect(caminoInicial("/espana", nuevo)).toBe("/es/espana");
  });
});
