import type { Metadata } from "next";
import { Suspense } from "react";
import { Contenedor } from "@/components/app/contenedor";
import { Cargando } from "@/components/ui/estados";
import { AjustesCuenta } from "@/features/identidad/perfil/ajustes-cuenta";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await obtenerDiccionario()).perfil.ajustesTitulo };
}

export default async function Pagina() {
  const t = await obtenerDiccionario();
  return (
    <Contenedor>
      <Suspense fallback={<Cargando texto={t.comun.cargando} />}>
        <AjustesCuenta textos={t.perfil} textosTema={t.nav} validacion={t.acceso.validacion} />
      </Suspense>
    </Contenedor>
  );
}
