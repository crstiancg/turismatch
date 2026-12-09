"use client";

import { MosaicoCategorias } from "@/features/categorias/mosaico-categorias";
import type { Diccionario } from "@/i18n/diccionarios";
import { TituloPaso } from "@/components/app/marco-pasos";

type Textos = Diccionario["bienvenida"]["gustos"];

/** Paso 2: qué le gusta hacer. Fichas grandes con la foto de cada categoría; se eligen varias (al menos 3). */
export function PasoGustos({ valor, alCambiar, error, textos }: { valor: string[]; alCambiar: (c: string[]) => void; error?: string; textos: Textos }) {
  return (
    <section aria-labelledby="paso-titulo" className="flex flex-col gap-8">
      <TituloPaso titulo={textos.titulo} subtitulo={textos.subtitulo} />
      <MosaicoCategorias valor={valor} alCambiar={alCambiar} textoElegida={textos.elegida} descritoPor={error ? "gustos-error" : undefined} />
      {error && (
        <p id="gustos-error" role="alert" className="font-semibold text-inti-400">
          {error}
        </p>
      )}
    </section>
  );
}
