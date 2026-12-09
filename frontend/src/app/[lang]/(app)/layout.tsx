import { Suspense } from "react";
import { BarraLateral, CabeceraMovil, PestanasMovil, VolverEscritorio } from "@/components/app/navegacion";
import { PuertaApp } from "@/components/app/puerta-app";
import { TransicionPagina } from "@/components/app/transicion-pagina";
import { AvisosAcoplados } from "@/features/avisos/avisos-acoplados";
import { MensajesAcoplados } from "@/features/chat/mensajes-acoplados";
import { obtenerDiccionario } from "@/i18n/diccionarios";
import { CHAT_ACTIVO } from "@/lib/funciones";

/**
 * Marco de la app para viajeros y anfitriones, detrás de la puerta (sin cuenta, solo la portada: ver `PuertaApp`).
 * Barra lateral en escritorio; en el celular,
 * cabecera arriba y pestañas abajo. El panel admin (`/admin`) tiene su propio marco y no pasa por aquí.
 * La navegación lee la URL (pestaña activa): va en Suspense para que el resto se prerenderice.
 * En escritorio, los mensajes quedan acoplados a la derecha (como en LinkedIn): columna en pantallas anchas, ventana abajo en las demás.
 */
export default async function LayoutApp({ children }: LayoutProps<"/[lang]">) {
  const t = await obtenerDiccionario();
  return (
    <PuertaApp>
      <div className="flex min-h-dvh flex-1">
        <Suspense fallback={<div className="hidden w-[4.75rem] shrink-0 border-r border-linea lg:block xl:w-64" />}>
          <BarraLateral textos={t.nav} />
        </Suspense>
        <div className="flex min-w-0 flex-1 flex-col">
          <Suspense fallback={<div className="h-14 border-b border-linea lg:hidden" />}>
            <CabeceraMovil textos={t.nav} />
          </Suspense>
          <Suspense>
            <VolverEscritorio textos={t.nav} />
          </Suspense>
          {/* Al cambiar de página, el contenido sale rápido y el nuevo entra subiendo un poco (la navegación queda quieta). */}
          <TransicionPagina>
            <div id="contenido" className="flex flex-1 flex-col">
              {children}
            </div>
          </TransicionPagina>
          <Suspense>
            <PestanasMovil textos={t.nav} />
          </Suspense>
        </div>
        {/* A la derecha, los mensajes; mientras el chat está apagado, los avisos ocupan su lugar. */}
        <Suspense>{CHAT_ACTIVO ? <MensajesAcoplados textos={t.chat} textosReportes={t.reportes} /> : <AvisosAcoplados textos={t.avisos} />}</Suspense>
      </div>
    </PuertaApp>
  );
}
