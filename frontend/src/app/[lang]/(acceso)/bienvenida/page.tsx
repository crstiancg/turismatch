import type { Metadata } from "next";
import { Suspense } from "react";
import { Bienvenida } from "@/features/identidad/bienvenida/bienvenida";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await obtenerDiccionario()).bienvenida.meta };
}

export default async function PaginaBienvenida() {
  const t = await obtenerDiccionario();
  return (
    // Lee ?volver (a dónde seguir al terminar): va en Suspense para que el resto se prerenderice.
    <Suspense>
      <Bienvenida textos={t.bienvenida} />
    </Suspense>
  );
}
