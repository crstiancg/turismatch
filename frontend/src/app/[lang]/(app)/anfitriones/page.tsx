import type { Metadata } from "next";
import { Suspense } from "react";
import { Contenedor } from "@/components/app/contenedor";
import { PestanasBusqueda } from "@/components/app/pestanas-busqueda";
import { Cargando } from "@/components/ui/estados";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import { BuscarAnfitriones } from "@/features/anfitriones/buscar-anfitriones";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  const t = await obtenerDiccionario();
  return { title: t.anfitriones.buscar.titulo, description: t.anfitriones.buscar.subtitulo };
}

/** Buscar anfitriones: la otra pestaña de la lupa, junto a las salidas. */
export default async function Anfitriones() {
  const t = await obtenerDiccionario();
  return (
    <Contenedor>
      <TituloPagina titulo={t.anfitriones.buscar.titulo} subtitulo={t.anfitriones.buscar.subtitulo} />
      <PestanasBusqueda activa="anfitriones" textos={t.nav.busqueda} />
      <Suspense fallback={<Cargando texto={t.comun.cargando} />}>
        <BuscarAnfitriones textos={t.anfitriones} />
      </Suspense>
    </Contenedor>
  );
}
