import { describe, expect, it } from "vitest";
import { destinoDeVuelta } from "./vuelta";

describe("destinoDeVuelta", () => {
  it("las páginas internas vuelven a su sección", () => {
    expect(destinoDeVuelta("/es/lugares/aramu-muru")).toBe("/es/lugares");
    expect(destinoDeVuelta("/en/ofertas/123")).toBe("/en/ofertas");
    expect(destinoDeVuelta("/es/anfitriones/abc")).toBe("/es/anfitriones");
    expect(destinoDeVuelta("/es/anfitrion/ofertas/nueva")).toBe("/es/anfitrion/ofertas");
    expect(destinoDeVuelta("/es/anfitrion/ofertas/abc")).toBe("/es/anfitrion/ofertas");
    expect(destinoDeVuelta("/es/anfitrion/publicaciones/nueva")).toBe("/es/anfitrion");
    expect(destinoDeVuelta("/es/anfitrion/perfil")).toBe("/es/anfitrion");
    expect(destinoDeVuelta("/es/avisos")).toBe("/es/inicio");
    expect(destinoDeVuelta("/es/perfil/editar")).toBe("/es/perfil");
  });

  it("las secciones principales no tienen vuelta", () => {
    for (const c of ["/es/inicio", "/es/lugares", "/es/ofertas", "/es/planes", "/es/perfil", "/es/anfitrion", "/es", "/xx/lugares/a"]) {
      expect(destinoDeVuelta(c)).toBeNull();
    }
  });
});
