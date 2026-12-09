import type { Metadata } from "next";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import { CategoriasAdmin } from "@/features/admin/categorias-admin";
import { SoloAdmin } from "@/features/admin/solo-admin";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  const t = await obtenerDiccionario();
  return { title: t.admin.categorias.titulo };
}

export default async function Pagina() {
  const t = await obtenerDiccionario();
  return (
    <SoloAdmin cargando={t.comun.cargando}>
      <TituloPagina titulo={t.admin.categorias.titulo} subtitulo={t.admin.categorias.subtitulo} />
      <CategoriasAdmin textos={t.admin.categorias} />
    </SoloAdmin>
  );
}
