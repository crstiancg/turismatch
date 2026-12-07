import type { Metadata } from "next";
import { Suspense } from "react";
import { Contenedor } from "@/components/app/contenedor";
import { Protegido } from "@/components/app/protegido";
import { Cargando } from "@/components/ui/estados";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import { Verificacion } from "@/features/anfitriones/verificacion";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  const t = await obtenerDiccionario();
  return { title: t.anfitriones.verificacion.titulo };
}

export default async function Pagina() {
  const t = await obtenerDiccionario();
  return (
    <Contenedor className="max-w-3xl">
      <TituloPagina titulo={t.anfitriones.verificacion.titulo} subtitulo={t.anfitriones.serAnfitrion.subtitulo} />
      <Suspense fallback={<Cargando texto={t.comun.cargando} />}>
        <Protegido>
          <Verificacion textos={t.anfitriones.verificacion} />
        </Protegido>
      </Suspense>
    </Contenedor>
  );
}
