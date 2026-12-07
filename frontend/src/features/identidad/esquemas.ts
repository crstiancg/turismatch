import { z } from "zod";
import type { Diccionario } from "@/i18n/diccionarios";

type Mensajes = Diccionario["acceso"]["validacion"];

/** Mismas reglas que `@ContrasenaSegura` del backend (que igual valida y rechaza las comunes). */
export const contrasenaSegura = (m: Mensajes) =>
  z.string().min(10, m.password).max(72, m.password).regex(/\p{L}/u, m.password).regex(/\d/, m.password);

export const esquemaIngreso = (m: Mensajes) =>
  z.object({ email: z.email(m.email), password: z.string().min(1, m.requerido) });

export const esquemaRegistro = (m: Mensajes) =>
  z.object({
    nombre: z.string().trim().min(2, m.nombre).max(80, m.nombre),
    email: z.email(m.email).max(254, m.email),
    password: contrasenaSegura(m),
  });

export const esquemaOlvido = (m: Mensajes) => z.object({ email: z.email(m.email) });

export const esquemaRestablecer = (m: Mensajes) => z.object({ nuevaPassword: contrasenaSegura(m) });

export const esquemaCambiarPassword = (m: Mensajes) =>
  z.object({ actual: z.string().min(1, m.requerido), nueva: contrasenaSegura(m) });
