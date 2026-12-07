import type { Metadata } from "next";
import { Suspense } from "react";
import { MarcoAcceso } from "@/components/app/marco-acceso";
import { AvisoRestablecida, FormularioIngreso } from "@/features/identidad/formularios-acceso";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await obtenerDiccionario()).acceso.ingresar.titulo };
}

export default async function Ingresar() {
  const t = await obtenerDiccionario();
  return (
    <MarcoAcceso titulo={t.acceso.ingresar.titulo} subtitulo={t.acceso.ingresar.subtitulo}>
      <Suspense>
        <AvisoRestablecida texto={t.acceso.restablecer.exito} />
        <FormularioIngreso textos={t.acceso} />
      </Suspense>
    </MarcoAcceso>
  );
}
