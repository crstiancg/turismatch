import type { Metadata } from "next";
import { Suspense } from "react";
import { Contenedor } from "@/components/app/contenedor";
import { Cargando } from "@/components/ui/estados";
import { EditarPerfilAnfitrion } from "@/features/anfitriones/editar-perfil-anfitrion";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  const t = await obtenerDiccionario();
  return { title: t.anfitriones.editar.titulo };
}

export default async function Pagina() {
  const t = await obtenerDiccionario();
  return (
    <Contenedor>
      <Suspense fallback={<Cargando texto={t.comun.cargando} />}>
        <EditarPerfilAnfitrion textos={t.anfitriones.editar} />
      </Suspense>
    </Contenedor>
  );
}
