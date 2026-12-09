"use client";

import { useComun } from "@/components/app/contexto";
import { IDIOMAS_HABLADOS } from "@/components/app/elegir-idiomas";
import { TituloPaso } from "@/components/app/marco-pasos";
import { Avatar } from "@/components/ui/avatar";
import { AreaTexto, Campo, ariaCampo } from "@/components/ui/campo";
import { ChipsCategorias } from "@/features/categorias/chips-categorias";
import type { Diccionario } from "@/i18n/diccionarios";
import { interpolar } from "@/lib/formato";
import { useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";
import { InsigniaVerificado } from "../insignia-verificado";
import { Contador, ErrorPaso, PASTILLA } from "./partes";
import { TEXTO_MAXIMO, TEXTO_MINIMO, type Presentacion } from "./datos-solicitud";

type Textos = Diccionario["anfitriones"]["solicitud"];

/** Paso 3: lo público. Lo que escribe se ve al lado tal como saldrá en su perfil. */
export function PasoPresentacion({
  valor,
  alCambiar,
  categorias,
  errores,
  textos,
  textoVerificado,
}: {
  valor: Presentacion;
  alCambiar: (p: Presentacion) => void;
  categorias: string[];
  errores: Partial<Record<keyof Presentacion, string>>;
  textos: Textos;
  textoVerificado: string;
}) {
  const { idiomas: nombres } = useComun();
  const t = textos.presentacion;
  const alternar = (codigo: string) => alCambiar({ ...valor, idiomas: valor.idiomas.includes(codigo) ? valor.idiomas.filter((i) => i !== codigo) : [...valor.idiomas, codigo] });

  return (
    <section aria-labelledby="paso-titulo" className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
      <div className="flex flex-col gap-8">
        <TituloPaso titulo={t.titulo} subtitulo={t.subtitulo} />
        <Campo id="presentacion" etiqueta={t.texto} error={errores.presentacion} className="animate-subir [animation-delay:120ms]">
          <AreaTexto
            {...ariaCampo("presentacion", errores.presentacion)}
            rows={6}
            maxLength={TEXTO_MAXIMO}
            placeholder={t.ejemplo}
            value={valor.presentacion}
            onChange={(e) => alCambiar({ ...valor, presentacion: e.target.value })}
            className="rounded-2xl px-4 py-3.5 text-lg"
          />
          <Contador largo={valor.presentacion.trim().length} minimo={TEXTO_MINIMO} plantilla={(n) => interpolar(textos.caracteres, { n, min: TEXTO_MINIMO })} />
        </Campo>
        <fieldset aria-describedby={errores.idiomas ? "idiomas-error" : undefined} className="flex animate-subir flex-col gap-3 [animation-delay:180ms]">
          <legend className="mb-3 text-sm font-medium">{t.idiomas}</legend>
          <div className="flex flex-wrap gap-2">
            {IDIOMAS_HABLADOS.map((codigo) => (
              <label key={codigo} className={PASTILLA}>
                <input type="checkbox" checked={valor.idiomas.includes(codigo)} onChange={() => alternar(codigo)} className="sr-only" />
                {nombres[codigo]}
              </label>
            ))}
          </div>
          <ErrorPaso id="idiomas-error">{errores.idiomas}</ErrorPaso>
        </fieldset>
      </div>
      <VistaPrevia presentacion={valor.presentacion} idiomas={IDIOMAS_HABLADOS.filter((c) => valor.idiomas.includes(c)).map((c) => nombres[c])} categorias={categorias} textos={t} textoVerificado={textoVerificado} />
    </section>
  );
}

/** Una tarjeta como la del perfil público. Solo adorna (aria-hidden): repite lo que ya está en el formulario. */
function VistaPrevia({ presentacion, idiomas, categorias, textos, textoVerificado }: { presentacion: string; idiomas: string[]; categorias: string[]; textos: Textos["presentacion"]; textoVerificado: string }) {
  const cuenta = useSesion((s) => s.cuenta);
  return (
    <aside aria-hidden className="flex flex-col gap-3">
      <p className="text-sm font-semibold text-tinta-suave lg:mt-2">{textos.vistaPrevia}</p>
      <div className="sticky top-28 flex animate-subir flex-col gap-4 rounded-[1.75rem] bg-white p-6 text-chicha-950 [animation-delay:200ms]">
        <div className="flex items-center gap-3">
          <Avatar nombre={cuenta?.nombre ?? ""} fotoUrl={cuenta?.fotoUrl} tamano="ml" />
          <div className="flex min-w-0 flex-col items-start gap-1">
            <p className="truncate text-xl font-black tracking-tight">{cuenta?.nombre}</p>
            <InsigniaVerificado texto={textoVerificado} className="bg-lago-50! text-lago-600!" />
          </div>
        </div>
        <ChipsCategorias codigos={categorias} etiqueta="" />
        <p className={cn("line-clamp-6 text-pretty whitespace-pre-line", !presentacion.trim() && "text-chicha-950/40")}>{presentacion.trim() || textos.sinTexto}</p>
        {idiomas.length > 0 && <p className="text-sm font-semibold text-chicha-950/70">{idiomas.join(" · ")}</p>}
      </div>
    </aside>
  );
}
