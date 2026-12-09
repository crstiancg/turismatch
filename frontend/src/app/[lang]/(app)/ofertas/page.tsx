import type { Metadata } from "next";
import { Suspense } from "react";
import { Contenedor } from "@/components/app/contenedor";
import { PestanasBusqueda } from "@/components/app/pestanas-busqueda";
import { RejillaCargando } from "@/components/ui/rejilla";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import { ExplorarOfertas } from "@/features/ofertas/explorar-ofertas";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  const t = await obtenerDiccionario();
  return { title: t.ofertas.explorar.titulo, description: t.ofertas.explorar.subtitulo };
}

export default async function Ofertas() {
  const t = await obtenerDiccionario();
  return (
    <Contenedor>
      <TituloPagina titulo={t.ofertas.explorar.titulo} subtitulo={t.ofertas.explorar.subtitulo} />
      <PestanasBusqueda activa="salidas" textos={t.nav.busqueda} />
      <Suspense fallback={<RejillaCargando />}>
        <ExplorarOfertas textos={t.ofertas} />
      </Suspense>
    </Contenedor>
  );
}
