"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useComun, useRuta } from "@/components/app/contexto";
import { Cargando } from "@/components/ui/estados";
import { COOKIE_CONOCE } from "@/lib/portada";
import { decidirPuerta } from "@/lib/puerta";
import { useSesion } from "@/lib/sesion/almacen";

const sinSuscripcion = () => () => {};
const caminoActual = () => window.location.pathname;
const sinCamino = () => null;

/**
 * La puerta de la app (ADR-0016): sin cuenta no se pasa de la portada. Lleva a la portada (si nunca entró en este
 * navegador o acaba de salir) o a ingresar (y de vuelta aquí), o a las
 * preguntas de bienvenida si aún no contó qué le gusta. La vista previa de una salida se ve sin cuenta: la página
 * misma la tapa entera y pide la cuenta (`VistaPreviaSalida`).
 *
 * La app se sigue renderizando debajo (así el servidor la prerenderiza y la navegación es instantánea); mientras no
 * se decide, una pantalla de carga la tapa. Es solo experiencia: la seguridad la pone el backend.
 * La URL se lee del navegador y no con `usePathname`, que obligaría a envolver toda la app en Suspense.
 */
export function PuertaApp({ children }: { children: ReactNode }) {
  const { estado, cuenta } = useSesion();
  const comun = useComun();
  const ruta = useRuta();
  const router = useRouter();
  const camino = useSyncExternalStore(sinSuscripcion, caminoActual, sinCamino);
  const decision = camino === null ? "esperar" : decidirPuerta(estado, cuenta?.bienvenidaPendiente ?? false, camino);

  useEffect(() => {
    if (decision !== "ingresar" && decision !== "bienvenida") return;
    const volver = encodeURIComponent(window.location.pathname + window.location.search);
    // Quien nunca entró en este navegador (o acaba de cerrar sesión) va a la portada; quien ya tuvo cuenta, a ingresar.
    const conoce = document.cookie.split("; ").some((c) => c.startsWith(`${COOKIE_CONOCE}=`));
    if (decision === "ingresar" && !conoce) router.replace(ruta(""));
    else router.replace(`${ruta(decision === "ingresar" ? "/ingresar" : "/bienvenida")}?volver=${volver}`);
  }, [decision, router, ruta]);

  const abierta = decision === "pasar" || decision === "vista-previa";
  return (
    <>
      {/* En columna, como el body: así el marco se estira al ancho de la pantalla y no crece con lo que tenga dentro. */}
      <div inert={!abierta} className="flex min-h-dvh flex-1 flex-col">
        {children}
      </div>
      {!abierta && (
        <div className="fixed inset-0 z-[70] flex bg-fondo">
          <Cargando texto={comun.cargando} className="flex-1" />
        </div>
      )}
    </>
  );
}
