import type { Metadata } from "next";
import { Suspense } from "react";
import { Contenedor } from "@/components/app/contenedor";
import { Cargando } from "@/components/ui/estados";
import { FormularioOferta } from "@/features/ofertas/formulario-oferta";
import { NuevaOferta } from "@/features/ofertas/mis-ofertas";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  const t = await obtenerDiccionario();
  return { title: t.ofertas.formulario.tituloNueva };
}

export default async function Pagina() {
  const t = await obtenerDiccionario();
  return (
    <Contenedor>
      <Suspense fallback={<Cargando texto={t.comun.cargando} />}>
        <NuevaOferta textos={t.ofertas}>
          <FormularioOferta textos={t.ofertas.formulario} />
        </NuevaOferta>
      </Suspense>
    </Contenedor>
  );
}
