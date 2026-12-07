import type { Metadata } from "next";
import { SoloAdmin } from "@/features/admin/solo-admin";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import { UsuariosAdmin } from "@/features/admin/usuarios-admin";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  const t = await obtenerDiccionario();
  return { title: t.admin.usuarios.titulo };
}

export default async function Pagina() {
  const t = await obtenerDiccionario();
  return (
    <SoloAdmin cargando={t.comun.cargando}>
      <TituloPagina titulo={t.admin.usuarios.titulo} subtitulo={t.admin.usuarios.subtitulo} />
      <UsuariosAdmin textos={t.admin.usuarios} />
    </SoloAdmin>
  );
}
