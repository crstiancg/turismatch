import type { Metadata } from "next";
import { MarcoAcceso } from "@/components/app/marco-acceso";
import { FormularioOlvido } from "@/features/identidad/formularios-acceso";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await obtenerDiccionario()).acceso.recuperar.titulo };
}

export default async function Recuperar() {
  const t = await obtenerDiccionario();
  return (
    <MarcoAcceso titulo={t.acceso.recuperar.titulo} subtitulo={t.acceso.recuperar.subtitulo}>
      <FormularioOlvido textos={t.acceso} />
    </MarcoAcceso>
  );
}
