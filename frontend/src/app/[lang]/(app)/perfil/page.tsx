import type { Metadata } from "next";
import { Suspense } from "react";
import { Contenedor } from "@/components/app/contenedor";
import { Cargando } from "@/components/ui/estados";
import { MiPerfil } from "@/features/identidad/perfil/mi-perfil";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await obtenerDiccionario()).perfil.titulo };
}

export default async function Perfil() {
  const t = await obtenerDiccionario();
  return (
    <Contenedor>
      <Suspense fallback={<Cargando texto={t.comun.cargando} />}>
        <MiPerfil textos={t.perfil} textoVerificado={t.anfitriones.verificado} />
      </Suspense>
    </Contenedor>
  );
}
