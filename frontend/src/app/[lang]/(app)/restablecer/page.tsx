import type { Metadata } from "next";
import { Suspense } from "react";
import { MarcoAcceso } from "@/components/app/marco-acceso";
import { FormularioRestablecer } from "@/features/identidad/formularios-acceso";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await obtenerDiccionario()).acceso.restablecer.titulo };
}

export default async function Restablecer() {
  const t = await obtenerDiccionario();
  return (
    <MarcoAcceso titulo={t.acceso.restablecer.titulo}>
      <Suspense>
        <FormularioRestablecer textos={t.acceso} />
      </Suspense>
    </MarcoAcceso>
  );
}
