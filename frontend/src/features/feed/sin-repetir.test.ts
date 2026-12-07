import { describe, expect, it } from "vitest";
import { sinRepetir } from "./sin-repetir";

describe("sinRepetir", () => {
  it("deja la primera aparición de cada publicación y conserva el orden", () => {
    const lista = [{ id: "a" }, { id: "b" }, { id: "a" }, { id: "c" }, { id: "b" }];
    expect(sinRepetir(lista).map((o) => o.id)).toEqual(["a", "b", "c"]);
  });
});
