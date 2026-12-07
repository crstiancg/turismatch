import type { Metadata } from "next";
import { SoloAdmin } from "@/features/admin/solo-admin";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import { AuditoriaAdmin } from "@/features/admin/auditoria-admin";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  const t = await obtenerDiccionario();
  return { title: t.admin.auditoria.titulo };
}

export default async function Pagina() {
  const t = await obtenerDiccionario();
  return (
    <SoloAdmin cargando={t.comun.cargando}>
      <TituloPagina titulo={t.admin.auditoria.titulo} subtitulo={t.admin.auditoria.subtitulo} />
      <AuditoriaAdmin textos={t.admin.auditoria} sistema={t.admin.tablero.sistemaActor} />
    </SoloAdmin>
  );
}
