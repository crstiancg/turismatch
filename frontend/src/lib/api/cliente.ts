import createClient from "openapi-fetch";
import { useSesion } from "@/lib/sesion/almacen";
import type { components, paths } from "./esquema";

/**
 * Cliente tipado de la API. Los tipos salen de `esquema.d.ts`, que se GENERA desde el backend:
 *
 *   npm run api:generar      (con el backend corriendo en http://localhost:8080)
 *
 * En el navegador usa rutas relativas (/api/...), que next.config.ts reescribe al backend.
 */
const clienteSinSesion = createClient<paths>({ baseUrl: "" });

let renovacion: Promise<string | null> | null = null;

/**
 * Pide un access token nuevo con la cookie httpOnly. Una sola petición a la vez: si diez
 * llamadas reciben 401 al mismo tiempo, todas esperan la misma renovación.
 */
export function renovarSesion(): Promise<string | null> {
  renovacion ??= (async () => {
    try {
      const { data, response } = await clienteSinSesion.POST("/api/auth/refresh");
      if (!response.ok || !data?.data) {
        useSesion.getState().quedarAnonimo();
        return null;
      }
      useSesion.getState().abrir(data.data);
      return data.data.accessToken;
    } catch {
      // Sin conexión: si aún no sabíamos si había sesión, se sigue como visitante.
      if (useSesion.getState().estado === "iniciando") useSesion.getState().quedarAnonimo();
      return null;
    } finally {
      renovacion = null;
    }
  })();
  return renovacion;
}

async function fetchConSesion(peticion: Request): Promise<Response> {
  if (useSesion.getState().estado === "iniciando") await renovarSesion();
  const reintento = peticion.clone();
  const token = useSesion.getState().token;
  if (token) peticion.headers.set("Authorization", `Bearer ${token}`);
  const respuesta = await fetch(peticion);
  if (respuesta.status !== 401 || !token || new URL(peticion.url).pathname.startsWith("/api/auth/")) return respuesta;

  // El access token venció (dura 15 min): se renueva una vez y se reintenta.
  const nuevo = await renovarSesion();
  if (!nuevo) return respuesta;
  reintento.headers.set("Authorization", `Bearer ${nuevo}`);
  return fetch(reintento);
}

export const api = createClient<paths>({ baseUrl: "", fetch: fetchConSesion });

export type Esquemas = components["schemas"];
