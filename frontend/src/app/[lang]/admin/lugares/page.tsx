import type { Metadata } from "next";
import { SoloAdmin } from "@/features/admin/solo-admin";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import { LugaresAdmin } from "@/features/admin/lugares-admin";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  const t = await obtenerDiccionario();
  return { title: t.admin.lugares.titulo };
}

export default async function Pagina() {
  const t = await obtenerDiccionario();
  return (
    <SoloAdmin cargando={t.comun.cargando}>
      <TituloPagina titulo={t.admin.lugares.titulo} subtitulo={t.admin.lugares.subtitulo} />
      <LugaresAdmin textos={t.admin.lugares} categorias={t.lugares.categorias} />
    </SoloAdmin>
  );
}
