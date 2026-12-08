import { describe, expect, it } from "vitest";
import { PROPORCION_DEFECTO, PROPORCION_MAX, PROPORCION_MIN, proporcionAcotada } from "./proporcion";

describe("proporcionAcotada", () => {
  it("respeta una foto horizontal común", () => {
    expect(proporcionAcotada(1600, 1200)).toBeCloseTo(4 / 3);
  });
  it("recorta una panorámica a 1.91:1", () => {
    expect(proporcionAcotada(4780, 1000)).toBe(PROPORCION_MAX);
  });
  it("recorta una vertical muy alta a 4:5", () => {
    expect(proporcionAcotada(900, 1600)).toBe(PROPORCION_MIN);
  });
  it("sin medidas usa la de por defecto", () => {
    expect(proporcionAcotada(0, 0)).toBe(PROPORCION_DEFECTO);
  });
});
