"use client";

import { TituloPaso } from "@/components/app/marco-pasos";
import { AreaTexto, Campo, ariaCampo } from "@/components/ui/campo";
import { MosaicoCategorias } from "@/features/categorias/mosaico-categorias";
import type { Diccionario } from "@/i18n/diccionarios";
import { interpolar } from "@/lib/formato";
import { Contador, ErrorPaso } from "./partes";
import { MAXIMO_CATEGORIAS, TEXTO_MAXIMO, TEXTO_MINIMO, type SobreSalidas } from "./datos-solicitud";

type Textos = Diccionario["anfitriones"]["solicitud"];

/** Paso 2: qué salidas arma. Las categorías van a su perfil; el relato de cómo son, solo al equipo. */
export function PasoSalidas({
  valor,
  alCambiar,
  errores,
  textos,
}: {
  valor: SobreSalidas;
  alCambiar: (s: SobreSalidas) => void;
  errores: Partial<Record<keyof SobreSalidas, string>>;
  textos: Textos;
}) {
  const t = textos.salidas;
  return (
    <section aria-labelledby="paso-titulo" className="flex flex-col gap-8">
      <TituloPaso titulo={t.titulo} subtitulo={t.subtitulo} />
      <MosaicoCategorias
        valor={valor.categorias}
        alCambiar={(categorias) => alCambiar({ ...valor, categorias })}
        maximo={MAXIMO_CATEGORIAS}
        textoElegida={t.elegida}
        descritoPor={errores.categorias ? "categorias-error" : undefined}
      />
      <ErrorPaso id="categorias-error">{errores.categorias}</ErrorPaso>
      <Campo
        id="motivo"
        etiqueta={<span className="text-2xl font-black tracking-tight">{t.motivo}</span>}
        ayuda={t.motivoAyuda}
        error={errores.motivo}
        className="max-w-3xl"
      >
        <AreaTexto
          {...ariaCampo("motivo", errores.motivo)}
          rows={5}
          maxLength={TEXTO_MAXIMO}
          placeholder={t.motivoEjemplo}
          value={valor.motivo}
          onChange={(e) => alCambiar({ ...valor, motivo: e.target.value })}
          className="rounded-2xl px-4 py-3.5 text-lg"
        />
        <Contador largo={valor.motivo.trim().length} minimo={TEXTO_MINIMO} plantilla={(n) => interpolar(textos.caracteres, { n, min: TEXTO_MINIMO })} />
      </Campo>
    </section>
  );
}
