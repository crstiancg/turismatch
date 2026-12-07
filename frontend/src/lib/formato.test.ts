import { describe, expect, it } from "vitest";
import { duracion, fechaHora, iniciales, interpolar, localAUtc, precio, relativo, utcALocal } from "./formato";

describe("formato", () => {
  it("convierte la hora local del lugar a UTC y de vuelta (Lima es UTC-5)", () => {
    expect(localAUtc("2026-12-20T17:00", "America/Lima")).toBe("2026-12-20T22:00:00.000Z");
    expect(utcALocal("2026-12-20T22:00:00.000Z", "America/Lima")).toBe("2026-12-20T17:00");
  });

  it("muestra la hora en la zona del lugar, no en la del navegador", () => {
    expect(fechaHora("2026-12-20T22:00:00Z", "America/Lima", "es")).toContain("5:00 p. m.");
  });

  it("precio en soles", () => {
    expect(precio(80, "es")).toMatch(/S\/\s?80\.00/);
  });

  it("duración legible", () => {
    expect(duracion(240)).toBe("4 h");
    expect(duracion(90)).toBe("1 h 30 min");
    expect(duracion(45)).toBe("45 min");
  });

  it("interpola y deja intactas las claves que faltan", () => {
    expect(interpolar("Hola {nombre}, {x}", { nombre: "Ana" })).toBe("Hola Ana, {x}");
  });

  it("iniciales", () => {
    expect(iniciales("ana  quispe mamani")).toBe("AQ");
  });

  it("dice cuándo es algo en palabras, en horas, días o semanas", () => {
    const ahora = Date.parse("2026-12-07T12:00:00Z");
    expect(relativo("2026-12-07T15:00:00Z", "es", ahora)).toBe("dentro de 3 horas");
    expect(relativo("2026-12-08T12:00:00Z", "es", ahora)).toBe("mañana");
    expect(relativo("2026-12-04T12:00:00Z", "en", ahora)).toBe("3 days ago");
    expect(relativo("2026-12-28T12:00:00Z", "es", ahora)).toBe("dentro de 3 semanas");
  });
});
