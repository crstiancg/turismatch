import type { Metadata } from "next";
import { Suspense } from "react";
import { Contenedor } from "@/components/app/contenedor";
import { Cargando } from "@/components/ui/estados";
import { MisPlanes } from "@/features/solicitudes/mis-planes";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  const t = await obtenerDiccionario();
  return { title: t.solicitudes.planes.titulo };
}

export default async function Pagina() {
  const t = await obtenerDiccionario();
  return (
    <Contenedor>
      <Suspense fallback={<Cargando texto={t.comun.cargando} />}>
        <MisPlanes textos={t.solicitudes} textosResenas={t.resenas} />
      </Suspense>
    </Contenedor>
  );
}
