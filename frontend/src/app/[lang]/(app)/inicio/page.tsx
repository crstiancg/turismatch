import { Suspense } from "react";
import { BienvenidaCompacta, ColumnaLateral } from "@/features/feed/columna-lateral";
import { FeedConPestanas } from "@/features/feed/feed-con-pestanas";
import { HistoriasLugares } from "@/features/feed/historias-lugares";
import { PublicacionCargando } from "@/features/feed/publicacion";
import { obtenerDiccionario } from "@/i18n/diccionarios";

/** Inicio: un feed como el de una red social. Lugares como historias y experiencias como publicaciones. */
export default async function Inicio() {
  const t = await obtenerDiccionario();
  return (
    <div className="mx-auto grid w-full max-w-[64rem] gap-16 pt-2 pb-24 sm:px-6 sm:pt-8 lg:grid-cols-[minmax(0,38rem)_19rem] lg:justify-center lg:pb-16">
      <main className="flex min-w-0 flex-col gap-6 sm:gap-8">
        <h1 className="sr-only">{t.feed.titulo}</h1>
        <Suspense>
          <HistoriasLugares etiqueta={t.feed.historias} />
        </Suspense>
        <Suspense>
          <BienvenidaCompacta textos={t.feed.lateral} />
        </Suspense>
        <Suspense fallback={<PublicacionCargando />}>
          <FeedConPestanas textos={t.feed} />
        </Suspense>
      </main>
      <aside className="hidden lg:block">
        <div className="sticky top-8 pt-2">
          <Suspense>
            <ColumnaLateral textos={t.feed.lateral} />
          </Suspense>
        </div>
      </aside>
    </div>
  );
}
