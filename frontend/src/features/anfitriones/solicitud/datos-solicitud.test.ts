import { describe, expect, it } from "vitest";
import { edad, limpiarDocumento, soloCelular, soloDocumento, soloNombre, primerPasoConError, validarDatos, validarPresentacion, validarSalidas, type DatosPersonales } from "./datos-solicitud";

const HOY = new Date(2026, 11, 9);
const validos: DatosPersonales = {
  nombres: "Rosa",
  apellidos: "Mamani Quispe",
  tipoDocumento: "DNI",
  numeroDocumento: "4567 8901",
  fechaNacimiento: "1990-05-20",
  celular: "+51 987 654 321",
  region: "puno",
  ciudad: "Juliaca",
};

describe("validarDatos", () => {
  it("acepta datos completos", () => {
    expect(validarDatos(validos, HOY)).toEqual({});
  });

  it("revisa el formato del documento según su tipo", () => {
    expect(validarDatos({ ...validos, numeroDocumento: "1234567" }, HOY).numeroDocumento).toBe("documentoDNI");
    expect(validarDatos({ ...validos, tipoDocumento: "CE", numeroDocumento: "12345678" }, HOY).numeroDocumento).toBe("documentoCE");
    expect(validarDatos({ ...validos, tipoDocumento: "PASAPORTE", numeroDocumento: "ab-12.34" }, HOY)).toEqual({});
  });

  it("pide ser mayor de edad, contando el día del cumpleaños", () => {
    expect(validarDatos({ ...validos, fechaNacimiento: "2008-12-10" }, HOY).fechaNacimiento).toBe("menorDeEdad");
    expect(validarDatos({ ...validos, fechaNacimiento: "2008-12-09" }, HOY)).toEqual({});
    expect(validarDatos({ ...validos, fechaNacimiento: "2030-01-01" }, HOY).fechaNacimiento).toBe("fecha");
  });

  it("marca lo que falta y el celular con letras", () => {
    const e = validarDatos({ ...validos, nombres: " ", region: "", celular: "98765abc" }, HOY);
    expect(e).toEqual({ nombres: "falta", region: "falta", celular: "celular" });
  });
});

describe("pasos de texto", () => {
  it("pide al menos una categoría y un motivo de 30 caracteres", () => {
    expect(validarSalidas({ categorias: [], motivo: "corto" })).toEqual({ categorias: "pocasCategorias", motivo: "textoCorto" });
    expect(validarSalidas({ categorias: ["trekking"], motivo: "x".repeat(30) })).toEqual({});
  });

  it("pide presentación e idiomas", () => {
    expect(validarPresentacion({ presentacion: "", idiomas: [] })).toEqual({ presentacion: "falta", idiomas: "falta" });
  });
});

describe("utilidades", () => {
  it("limpia el documento y calcula la edad", () => {
    expect(limpiarDocumento(" 45.678-901 ")).toBe("45678901");
    expect(edad("1990-05-20", HOY)).toBe(36);
    expect(edad("no", HOY)).toBeNull();
  });

  it("vuelve al primer paso con un campo rechazado", () => {
    expect(primerPasoConError(["selfie", "motivo"])).toBe(1);
    expect(primerPasoConError(["otro"])).toBeNull();
  });
});

describe("filtros de escritura", () => {
  it("el DNI y el carné solo aceptan números, con su largo", () => {
    expect(soloDocumento("DNI", "SADSA 4567-89012")).toBe("45678901");
    expect(soloDocumento("CE", "abc1234567890123")).toBe("123456789012");
    expect(soloDocumento("PASAPORTE", "ab-12.cd 34")).toBe("AB12CD34");
  });

  it("el celular solo acepta números, espacios y un + al inicio", () => {
    expect(soloCelular("+51 98a7+65")).toBe("+51 98765");
  });

  it("los nombres no aceptan números ni símbolos", () => {
    expect(soloNombre("Ñaña José2 @O'Higgins")).toBe("Ñaña José O'Higgins");
  });

  it("un nombre necesita al menos dos letras", () => {
    const e = validarDatos({ ...validos, nombres: "a", ciudad: "Juliaca 2" }, HOY);
    expect(e).toEqual({ nombres: "nombreCorto", ciudad: "nombre" });
  });
});
