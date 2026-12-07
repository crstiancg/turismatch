import type { Metadata } from "next";
import { Suspense } from "react";
import { Contenedor } from "@/components/app/contenedor";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import { ExplorarLugares } from "@/features/lugares/explorar-lugares";
import { MosaicoLugaresCargando } from "@/features/lugares/tarjeta-lugar";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  const t = await obtenerDiccionario();
  return { title: t.lugares.titulo, description: t.lugares.subtitulo };
}

export default async function Lugares() {
  const t = await obtenerDiccionario();
  return (
    <Contenedor>
      <TituloPagina titulo={t.lugares.titulo} subtitulo={t.lugares.subtitulo} />
      <Suspense fallback={<MosaicoLugaresCargando />}>
        <ExplorarLugares textos={t.lugares} />
      </Suspense>
    </Contenedor>
  );
}
