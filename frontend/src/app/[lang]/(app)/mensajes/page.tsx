import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Contenedor } from "@/components/app/contenedor";
import { Cargando } from "@/components/ui/estados";
import { Mensajes } from "@/features/chat/mensajes";
import { idiomaActual, obtenerDiccionario } from "@/i18n/diccionarios";
import { CHAT_ACTIVO } from "@/lib/funciones";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await obtenerDiccionario()).chat.titulo };
}

export default async function Pagina() {
  // Chat apagado hasta nuevo aviso (`lib/funciones.ts`): un enlace viejo a /mensajes lleva al inicio.
  if (!CHAT_ACTIVO) redirect(`/${await idiomaActual()}/inicio`);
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
