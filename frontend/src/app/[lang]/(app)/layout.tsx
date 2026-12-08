import { Suspense, ViewTransition } from "react";
import { BarraLateral, CabeceraMovil, PestanasMovil } from "@/components/app/navegacion";
import { MensajesAcoplados } from "@/features/chat/mensajes-acoplados";
import { obtenerDiccionario } from "@/i18n/diccionarios";

/**
 * Marco de la app para viajeros y anfitriones: barra lateral en escritorio; en el celular,
 * cabecera arriba y pestañas abajo. El panel admin (`/admin`) tiene su propio marco y no pasa por aquí.
 * La navegación lee la URL (pestaña activa): va en Suspense para que el resto se prerenderice.
 * En escritorio, los mensajes quedan acoplados a la derecha (como en LinkedIn): columna en pantallas anchas, ventana abajo en las demás.
 */
export default async function LayoutApp({ children }: LayoutProps<"/[lang]">) {
  const t = await obtenerDiccionario();
  return (
    <div className="flex min-h-dvh flex-1">
      <Suspense fallback={<div className="hidden w-[4.75rem] shrink-0 border-r border-linea lg:block xl:w-64" />}>
        <BarraLateral textos={t.nav} />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense fallback={<div className="h-14 border-b border-linea lg:hidden" />}>
          <CabeceraMovil textos={t.nav} />
        </Suspense>
        {/* Al navegar, el contenido sale rápido y el nuevo entra subiendo un poco (la navegación queda quieta). */}
        <ViewTransition default="pagina">
          <div id="contenido" className="flex flex-1 flex-col">
            {children}
          </div>
        </ViewTransition>
        <Suspense>
          <PestanasMovil textos={t.nav} />
        </Suspense>
      </div>
      <Suspense>
        <MensajesAcoplados textos={t.chat} textosReportes={t.reportes} />
      </Suspense>
    </div>
  );
}
