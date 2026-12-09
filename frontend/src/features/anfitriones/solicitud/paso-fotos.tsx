"use client";

import { Check, LockKeyhole } from "lucide-react";
import { TituloPaso } from "@/components/app/marco-pasos";
import { ElegirFoto } from "@/components/ui/elegir-foto";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Fotos } from "./datos-solicitud";

type Textos = Diccionario["anfitriones"]["solicitud"]["fotos"];

/** Paso 4: las fotos que prueban que es quien dice ser. En el celular, cada zona abre la cámara adecuada. */
export function PasoFotos({ valor, alCambiar, errores, textos }: { valor: Fotos; alCambiar: (f: Fotos) => void; errores: Partial<Record<keyof Fotos, string>>; textos: Textos }) {
  return (
    <section aria-labelledby="paso-titulo" className="flex flex-col gap-8">
      <TituloPaso titulo={textos.titulo} subtitulo={textos.subtitulo} />
      <ul className="flex animate-subir flex-wrap gap-2 [animation-delay:100ms]">
        {textos.consejos.map((c) => (
          <li key={c} className="inline-flex items-center gap-2 rounded-full bg-superficie py-2 pr-4 pl-2.5 text-sm font-semibold">
            <span aria-hidden className="grid size-6 place-items-center rounded-full bg-musgo-400 text-chicha-950">
              <Check className="size-4" strokeWidth={3} />
            </span>
            {c}
          </li>
        ))}
      </ul>
      <div className="grid max-w-4xl animate-subir gap-5 [animation-delay:160ms] sm:grid-cols-2">
        <ElegirFoto etiqueta={textos.dni} ayuda={textos.dniAyuda} archivo={valor.dni} alElegir={(dni) => alCambiar({ ...valor, dni })} error={errores.dni} camara="environment" />
        <ElegirFoto etiqueta={textos.selfie} ayuda={textos.selfieAyuda} archivo={valor.selfie} alElegir={(selfie) => alCambiar({ ...valor, selfie })} error={errores.selfie} camara="user" />
      </div>
      <p className="flex max-w-2xl items-start gap-3 text-pretty text-tinta-suave">
        <LockKeyhole aria-hidden className="mt-0.5 size-5 shrink-0 text-inti-400" />
        {textos.privacidad}
      </p>
    </section>
  );
}
