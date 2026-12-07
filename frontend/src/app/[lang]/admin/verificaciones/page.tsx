import type { Metadata } from "next";
import { SoloAdmin } from "@/features/admin/solo-admin";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import { VerificacionesAdmin } from "@/features/admin/verificaciones-admin";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  const t = await obtenerDiccionario();
  return { title: t.admin.verificaciones.titulo };
}

export default async function Pagina() {
  const t = await obtenerDiccionario();
  return (
    <SoloAdmin cargando={t.comun.cargando}>
      <TituloPagina titulo={t.admin.verificaciones.titulo} subtitulo={t.admin.verificaciones.subtitulo} />
      <VerificacionesAdmin textos={t.admin.verificaciones} />
    </SoloAdmin>
  );
}
