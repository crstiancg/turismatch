import { describe, expect, it } from "vitest";
import { destinoSeguro } from "./formularios";

describe("destinoSeguro", () => {
  it("acepta rutas internas y rechaza otros sitios", () => {
    expect(destinoSeguro("/es/planes", "/es")).toBe("/es/planes");
    expect(destinoSeguro("//malo.com", "/es")).toBe("/es");
    expect(destinoSeguro("https://malo.com", "/es")).toBe("/es");
    expect(destinoSeguro(null, "/es")).toBe("/es");
  });
});
