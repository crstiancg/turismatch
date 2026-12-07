import { describe, expect, it } from "vitest";
import es from "@/i18n/diccionarios/es.json";
import { esquemaRegistro } from "./esquemas";

const registro = esquemaRegistro(es.acceso.validacion);

describe("esquemaRegistro", () => {
  it("exige una contraseña de 10+ caracteres con letras y números, como el backend", () => {
    const base = { nombre: "Ana", email: "ana@correo.pe" };
    expect(registro.safeParse({ ...base, password: "lagoTiticaca2026" }).success).toBe(true);
    expect(registro.safeParse({ ...base, password: "corta1" }).success).toBe(false);
    expect(registro.safeParse({ ...base, password: "sololetrasmuchas" }).success).toBe(false);
    expect(registro.safeParse({ ...base, password: "12345678901" }).success).toBe(false);
  });
});
