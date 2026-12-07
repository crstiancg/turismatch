import type { Metadata } from "next";
import { Suspense } from "react";
import { Contenedor } from "@/components/app/contenedor";
import { Cargando } from "@/components/ui/estados";
import { Mensajes } from "@/features/chat/mensajes";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await obtenerDiccionario()).chat.titulo };
}

export default async function Pagina() {
  const t = await obtenerDiccionario();
  return (
    <Contenedor className="pb-24 md:pb-8">
      <h1 className="sr-only">{t.chat.titulo}</h1>
      <Suspense fallback={<Cargando texto={t.comun.cargando} />}>
        <Mensajes textos={t.chat} textosReportes={t.reportes} />
      </Suspense>
    </Contenedor>
  );
}
