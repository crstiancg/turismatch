import type { Metadata } from "next";
import { SoloAdmin } from "@/features/admin/solo-admin";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import { ReportesAdmin } from "@/features/admin/reportes-admin";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  const t = await obtenerDiccionario();
  return { title: t.admin.reportes.titulo };
}

export default async function Pagina() {
  const t = await obtenerDiccionario();
  return (
    <SoloAdmin cargando={t.comun.cargando}>
      <TituloPagina titulo={t.admin.reportes.titulo} subtitulo={t.admin.reportes.subtitulo} />
      <ReportesAdmin textos={t.admin.reportes} />
    </SoloAdmin>
  );
}
