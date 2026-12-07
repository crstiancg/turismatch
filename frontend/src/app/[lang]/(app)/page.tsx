import { Suspense } from "react";
import { BienvenidaCompacta, ColumnaLateral } from "@/features/feed/columna-lateral";
import { Feed } from "@/features/feed/feed";
import { TiraLugares } from "@/features/feed/lugares-del-lago";
import { PublicacionCargando } from "@/features/feed/publicacion";
import { obtenerDiccionario } from "@/i18n/diccionarios";

/**
 * Inicio: las próximas experiencias como planes con fecha (no fotos sueltas) y, al lado, los lugares
 * con su altitud y los anfitriones. En el celular, los lugares van en una tira arriba.
 */
export default async function Inicio() {
  const t = await obtenerDiccionario();
  return (
    <div className="mx-auto grid w-full max-w-[60rem] gap-16 pt-2 pb-24 sm:px-6 sm:pt-8 lg:grid-cols-[minmax(0,35rem)_19rem] lg:justify-center lg:pb-16">
      <main className="flex min-w-0 flex-col gap-6 sm:gap-8">
        <header className="px-4 sm:px-0">
          <h1 className="font-serif text-[2.5rem] leading-none sm:text-5xl">{t.feed.encabezado}</h1>
          <p className="mt-2 text-sm text-pretty text-tinta-suave">{t.feed.bajada}</p>
        </header>
        <Suspense>
          <TiraLugares etiqueta={t.feed.historias} />
        </Suspense>
        <Suspense>
          <BienvenidaCompacta textos={t.feed.lateral} />
        </Suspense>
        <Suspense fallback={<PublicacionCargando />}>
          <Feed textos={t.feed} />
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
