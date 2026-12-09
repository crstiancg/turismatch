import { describe, expect, it } from "vitest";
import { claveDia, desdeClave, proximosDias, rangoDelDia, rangoFinde } from "./dias";

describe("días de los filtros", () => {
  it("la clave del día va y vuelve", () => {
    const d = new Date(2026, 11, 9);
    expect(claveDia(d)).toBe("2026-12-09");
    expect(desdeClave("2026-12-09")?.getTime()).toBe(d.getTime());
  });

  it("una clave inválida no es un día", () => {
    expect(desdeClave("2026-02-31")).toBeNull();
    expect(desdeClave("mañana")).toBeNull();
  });

  it("los próximos días cruzan de mes", () => {
    const dias = proximosDias(new Date(2026, 11, 30), 4).map(claveDia);
    expect(dias).toEqual(["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]);
  });

  it("el rango de un día va de medianoche al último milisegundo", () => {
    const r = rangoDelDia(new Date(2026, 11, 9, 15, 30));
    expect(new Date(r.desde).getTime()).toBe(new Date(2026, 11, 9).getTime());
    expect(new Date(r.hasta).getTime()).toBe(new Date(2026, 11, 10).getTime() - 1);
  });

  it("el finde desde un miércoles es el sábado y domingo que vienen", () => {
    const r = rangoFinde(new Date(2026, 11, 9)); // miércoles
    expect(new Date(r.desde).getTime()).toBe(new Date(2026, 11, 12).getTime());
    expect(new Date(r.hasta).getTime()).toBe(new Date(2026, 11, 14).getTime() - 1);
  });

  it("un domingo, el finde es este mismo", () => {
    const r = rangoFinde(new Date(2026, 11, 13)); // domingo
    expect(new Date(r.desde).getTime()).toBe(new Date(2026, 11, 12).getTime());
    expect(new Date(r.hasta).getTime()).toBe(new Date(2026, 11, 14).getTime() - 1);
  });
});
