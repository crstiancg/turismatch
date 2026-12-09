import { describe, expect, it } from "vitest";
import { armarAsientos, MAXIMO_DIBUJADOS, nombresQueVan } from "./asientos";

const persona = (id: string, nombre: string) => ({ id, nombre });
const van = [
  { persona: persona("d", "Diego Vargas Ruiz"), personas: 2 },
  { persona: persona("s", "Sofía Ramírez"), personas: 1 },
];

describe("armarAsientos", () => {
  it("pone a cada persona, sus acompañantes con su color y luego los libres", () => {
    const { asientos, libresOcultos } = armarAsientos(van, 6, "s");
    expect(asientos.map((a) => a.tipo)).toEqual(["persona", "acompanante", "persona", "libre", "libre", "libre"]);
    expect(asientos[1]).toMatchObject({ tipo: "acompanante", color: 0 });
    expect(asientos[2]).toMatchObject({ tipo: "persona", color: 1, soyYo: true });
    expect(libresOcultos).toBe(0);
  });

  it("con muchos cupos dibuja hasta el máximo y cuenta los libres que no entran", () => {
    const { asientos, libresOcultos } = armarAsientos(van, 40);
    expect(asientos).toHaveLength(MAXIMO_DIBUJADOS);
    expect(libresOcultos).toBe(40 - MAXIMO_DIBUJADOS);
  });

  it("sin nadie, todos libres", () => {
    expect(armarAsientos([], 3).asientos.every((a) => a.tipo === "libre")).toBe(true);
  });
});

describe("nombresQueVan", () => {
  it("usa el nombre de pila y pone «tú» al final", () => {
    expect(nombresQueVan(van, "tú", "es-PE", "s")).toBe("Diego y tú");
    expect(nombresQueVan(van, "tú", "es-PE")).toBe("Diego y Sofía");
  });
});
