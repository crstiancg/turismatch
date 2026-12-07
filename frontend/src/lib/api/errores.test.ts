import { describe, expect, it } from "vitest";
import { ErrorApi, confirmar, datos, mensajeDeError } from "./errores";

const respuesta = (status: number) => new Response(null, { status });

describe("datos", () => {
  it("devuelve lo que viene dentro del envoltorio", () => {
    expect(datos({ data: { data: { id: "1" } }, response: respuesta(200) })).toEqual({ id: "1" });
  });

  it("lanza ErrorApi con el mensaje y los errores por campo del backend", () => {
    const error = { success: false, message: "Revisa los datos.", data: { email: "Correo no válido." } };
    try {
      datos({ error, response: respuesta(400) });
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(ErrorApi);
      expect((e as ErrorApi).status).toBe(400);
      expect((e as ErrorApi).message).toBe("Revisa los datos.");
      expect((e as ErrorApi).campos).toEqual({ email: "Correo no válido." });
    }
  });
});

describe("mensajeDeError", () => {
  it("usa el mensaje del backend en errores 4xx y el genérico en el resto", () => {
    expect(mensajeDeError(new ErrorApi(409, "Ya tienes una solicitud."), "Algo falló")).toBe("Ya tienes una solicitud.");
    expect(mensajeDeError(new ErrorApi(500, "NullPointer…"), "Algo falló")).toBe("Algo falló");
    expect(mensajeDeError(new TypeError("Failed to fetch"), "Algo falló")).toBe("Algo falló");
  });

  it("confirmar no lanza si salió bien", () => {
    expect(() => confirmar({ data: { success: true }, response: respuesta(200) })).not.toThrow();
  });
});
