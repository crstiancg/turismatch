import type { Metadata } from "next";
import { Suspense } from "react";
import { SerAnfitrion } from "@/features/anfitriones/solicitud/ser-anfitrion";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await obtenerDiccionario()).anfitriones.solicitud.meta };
}

/** "Quiero ser anfitrión": a pantalla completa y en oscuro, como la bienvenida (grupo de acceso). */
export default async function PaginaSerAnfitrion() {
  const t = await obtenerDiccionario();
  return (
    <Suspense>
      <SerAnfitrion textos={t.anfitriones.solicitud} textoVerificado={t.anfitriones.verificado} />
    </Suspense>
  );
}
