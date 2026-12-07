import { describe, expect, it } from "vitest";
import { agruparMensajes } from "./agrupar-mensajes";

const msj = (autorId: string, hhmm: string) => ({ autorId, enviadoEn: `2026-12-07T${hhmm}:00Z` });

describe("agruparMensajes", () => {
  it("pone fecha al inicio y después de una pausa larga", () => {
    const r = agruparMensajes([msj("a", "10:00"), msj("b", "10:05"), msj("a", "10:40")], "a");
    expect(r.map((x) => x.separador !== null)).toEqual([true, false, true]);
  });

  it("junta mensajes seguidos de la misma persona en una racha", () => {
    const r = agruparMensajes([msj("b", "10:00"), msj("b", "10:01"), msj("b", "10:02"), msj("a", "10:03")], "a");
    expect(r.map((x) => [x.primero, x.ultimo])).toEqual([
      [true, false],
      [false, false],
      [false, true],
      [true, true],
    ]);
    expect(r.map((x) => x.mio)).toEqual([false, false, false, true]);
  });

  it("una pausa corta la racha aunque escriba la misma persona", () => {
    const r = agruparMensajes([msj("b", "10:00"), msj("b", "11:00")], "a");
    expect(r.map((x) => [x.primero, x.ultimo])).toEqual([
      [true, true],
      [true, true],
    ]);
  });

  it("lista vacía", () => {
    expect(agruparMensajes([], "a")).toEqual([]);
  });
});
