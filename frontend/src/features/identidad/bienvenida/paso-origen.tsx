"use client";

import Image from "next/image";
import { useIdioma } from "@/components/app/contexto";
import { Desplegable } from "@/components/ui/desplegable";
import { FOTOS, type ClaveFoto } from "@/features/portada/fotos";
import type { Diccionario } from "@/i18n/diccionarios";
import { REGIONES_PERU, paises } from "@/lib/origen";
import { cn } from "@/lib/utils";
import { TituloPaso } from "@/components/app/marco-pasos";

type Textos = Diccionario["bienvenida"]["origen"];

/** Las regiones del catálogo tienen foto en la portada: se muestra en su ficha. */
const FOTO_REGION: Partial<Record<string, ClaveFoto>> = {
  amazonas: "amazonasGocta",
  ancash: "ancashLaguna69",
  arequipa: "arequipaMisti",
  cusco: "cuscoMachuPicchu",
  ica: "icaHuacachina",
  lima: "limaCostaVerde",
  loreto: "selvaRio",
  puno: "punoTaquile",
};

export type Origen = { deAqui: boolean; region: string; pais: string };

const PUERTA =
  "inline-flex min-h-14 flex-1 items-center justify-center rounded-full px-6 text-base font-bold transition-[background-color,color,scale] duration-200 ease-resorte active:scale-95 sm:flex-none";

/** Paso 1: de dónde es. Del Perú, su región (fichas grandes); de afuera, su país. */
export function PasoOrigen({ valor, alCambiar, error, textos }: { valor: Origen; alCambiar: (o: Origen) => void; error?: string; textos: Textos }) {
  const idioma = useIdioma();
  return (
    <section aria-labelledby="paso-titulo" className="flex flex-col gap-8">
      <TituloPaso titulo={textos.titulo} subtitulo={textos.subtitulo} />
      <div className="flex gap-3">
        {[true, false].map((deAqui) => (
          <button
            key={String(deAqui)}
            type="button"
            aria-pressed={valor.deAqui === deAqui}
            onClick={() => alCambiar({ ...valor, deAqui })}
            className={cn(PUERTA, valor.deAqui === deAqui ? "bg-white text-chicha-950" : "bg-superficie text-tinta hover:bg-white/10")}
          >
            {deAqui ? textos.peru : textos.otroPais}
          </button>
        ))}
      </div>

      {valor.deAqui ? (
        <fieldset aria-describedby={error ? "origen-error" : undefined}>
          <legend className="sr-only">{textos.region}</legend>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {REGIONES_PERU.map((r, i) => {
              const foto = FOTO_REGION[r.slug];
              return (
                <label
                  key={r.slug}
                  style={{ animationDelay: `${i * 18}ms` }}
                  className="flex min-h-14 animate-subir cursor-pointer items-center gap-3 rounded-full bg-superficie py-2 pr-4 pl-2 font-semibold transition-[background-color,color,scale] duration-200 ease-resorte select-none hover:bg-white/10 active:scale-95 has-checked:bg-inti-500 has-checked:text-chicha-950 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-inti-400"
                >
                  <input type="radio" name="region" value={r.slug} checked={valor.region === r.slug} onChange={() => alCambiar({ ...valor, region: r.slug })} className="sr-only" />
                  <span aria-hidden className="relative size-10 shrink-0 overflow-hidden rounded-full bg-chicha-500">
                    {foto && <Image src={FOTOS[foto].imagen} alt="" sizes="40px" fill className="object-cover" />}
                  </span>
                  <span className="truncate">{r.nombre}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ) : (
        <div className="flex max-w-md flex-col gap-1.5">
          <label htmlFor="pais" className="text-sm font-medium">
            {textos.pais}
          </label>
          <Desplegable
            id="pais"
            valor={valor.pais}
            alCambiar={(pais) => alCambiar({ ...valor, pais })}
            opciones={paises(idioma).map((p) => ({ valor: p.codigo, etiqueta: p.nombre }))}
            placeholder={textos.eligePais}
            etiqueta={textos.pais}
            buscar={textos.buscarPais}
            sinResultados={textos.sinPaises}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "origen-error" : undefined}
            className="min-h-14 text-lg"
          />
        </div>
      )}
      {error && (
        <p id="origen-error" role="alert" className="font-semibold text-inti-400">
          {error}
        </p>
      )}
    </section>
  );
}
