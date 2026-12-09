import type { Metadata } from "next";
import { Suspense } from "react";
import { MarcoAcceso } from "@/components/app/marco-acceso";
import { FormularioRegistro } from "@/features/identidad/formularios-acceso";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await obtenerDiccionario()).acceso.registro.titulo };
}

export default async function Registro() {
  const t = await obtenerDiccionario();
  return (
    <MarcoAcceso titulo={t.acceso.registro.titulo} subtitulo={t.acceso.registro.subtitulo}>
      {/* El formulario lee ?volver (a dónde ir después): va en Suspense para que el resto se prerenderice. */}
      <Suspense>
        <FormularioRegistro textos={t.acceso} />
      </Suspense>
    </MarcoAcceso>
  );
}
