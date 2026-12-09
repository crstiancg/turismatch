import { describe, expect, it } from "vitest";
import type { Esquemas } from "@/lib/api/cliente";
import { repartirSalidas } from "./repartir-salidas";

const AHORA = Date.parse("2026-12-09T12:00:00Z");
const persona = { id: "p", nombre: "P" };
const solicitud = (id: string, estado: Esquemas["SolicitudVista"]["estado"], inicio: string): Esquemas["SolicitudVista"] => ({
  id,
  estado,
  personas: 1,
  creadaEn: inicio,
  viajero: persona,
  anfitrion: persona,
  oferta: { id, titulo: id, anfitrionId: "a", lugarId: "l", lugarNombre: "L", zonaHoraria: "America/Lima", inicio, duracionMin: 120, estado: "PUBLICADA", cuposDisponibles: 1 },
});

describe("repartirSalidas", () => {
  it("separa próximas y pasadas, cada una en su orden", () => {
    const { proximas, fuiste } = repartirSalidas(
      [
        solicitud("lejana", "ACEPTADA", "2026-12-20T12:00:00Z"),
        solicitud("pendiente", "PENDIENTE", "2026-12-10T12:00:00Z"),
        solicitud("en-curso", "ACEPTADA", "2026-12-09T11:00:00Z"),
        solicitud("vieja", "COMPLETADA", "2026-11-01T12:00:00Z"),
        solicitud("ayer", "ACEPTADA", "2026-12-08T12:00:00Z"),
        solicitud("pendiente-pasada", "PENDIENTE", "2026-12-01T12:00:00Z"),
      ],
      AHORA,
    );
    expect(proximas.map((s) => s.id)).toEqual(["en-curso", "pendiente", "lejana"]);
    expect(fuiste.map((s) => s.id)).toEqual(["ayer", "vieja"]);
  });
});
