"use client";

import { LockKeyhole } from "lucide-react";
import { TituloPaso } from "@/components/app/marco-pasos";
import { Campo, Entrada, ariaCampo } from "@/components/ui/campo";
import { Desplegable } from "@/components/ui/desplegable";
import type { Diccionario } from "@/i18n/diccionarios";
import { interpolar } from "@/lib/formato";
import { REGIONES_PERU } from "@/lib/origen";
import { cn } from "@/lib/utils";
import { CONTROL_GRANDE, PASTILLA } from "./partes";
import { TIPOS_DOCUMENTO, edad, soloCelular, soloDocumento, soloNombre, type DatosPersonales } from "./datos-solicitud";

type Textos = Diccionario["anfitriones"]["solicitud"]["datos"];
type ErroresTexto = Partial<Record<keyof DatosPersonales, string>>;

/** Paso 1: quién es. Datos privados, que solo revisa el equipo; al lado, su ficha se va llenando mientras escribe. */
export function PasoDatos({
  valor,
  alCambiar,
  alSalir,
  errores,
  textos,
}: {
  valor: DatosPersonales;
  alCambiar: (d: DatosPersonales) => void;
  /** Al dejar un campo se revisa ese campo, sin esperar a "Siguiente". */
  alSalir: (campo: keyof DatosPersonales) => void;
  errores: ErroresTexto;
  textos: Textos;
}) {
  const poner = <K extends keyof DatosPersonales>(campo: K, v: DatosPersonales[K]) => alCambiar({ ...valor, [campo]: v });
  const numerico = valor.tipoDocumento !== "PASAPORTE";

  return (
    <section aria-labelledby="paso-titulo" className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
      <div className="flex flex-col gap-8">
        <TituloPaso titulo={textos.titulo} subtitulo={textos.subtitulo} />
        <div className="grid animate-subir gap-x-5 gap-y-6 [animation-delay:120ms] sm:grid-cols-2">
          <Campo id="nombres" etiqueta={textos.nombres} error={errores.nombres}>
            <Entrada {...ariaCampo("nombres", errores.nombres)} autoComplete="given-name" maxLength={80} value={valor.nombres} onChange={(e) => poner("nombres", soloNombre(e.target.value))} onBlur={() => alSalir("nombres")} className={CONTROL_GRANDE} />
          </Campo>
          <Campo id="apellidos" etiqueta={textos.apellidos} error={errores.apellidos}>
            <Entrada {...ariaCampo("apellidos", errores.apellidos)} autoComplete="family-name" maxLength={80} value={valor.apellidos} onChange={(e) => poner("apellidos", soloNombre(e.target.value))} onBlur={() => alSalir("apellidos")} className={CONTROL_GRANDE} />
          </Campo>

          <fieldset className="flex flex-col gap-2 sm:col-span-2">
            <legend className="mb-2 text-sm font-medium">{textos.documento}</legend>
            <div className="flex flex-wrap gap-2">
              {TIPOS_DOCUMENTO.map((tipo) => (
                <label key={tipo} className={PASTILLA}>
                  <input type="radio" name="tipoDocumento" value={tipo} checked={valor.tipoDocumento === tipo} onChange={() => alCambiar({ ...valor, tipoDocumento: tipo, numeroDocumento: soloDocumento(tipo, valor.numeroDocumento) })} className="sr-only" />
                  {textos.tipos[tipo]}
                </label>
              ))}
            </div>
          </fieldset>
          <Campo id="numeroDocumento" etiqueta={`${textos.numero} (${textos.tipos[valor.tipoDocumento]})`} error={errores.numeroDocumento}>
            <Entrada
              {...ariaCampo("numeroDocumento", errores.numeroDocumento)}
              inputMode={numerico ? "numeric" : "text"}
              autoCapitalize="characters"
              autoComplete="off"
              value={valor.numeroDocumento}
              onChange={(e) => poner("numeroDocumento", soloDocumento(valor.tipoDocumento, e.target.value))}
              onBlur={() => alSalir("numeroDocumento")}
              className={cn(CONTROL_GRANDE, "tracking-wider uppercase")}
            />
          </Campo>
          <Campo id="fechaNacimiento" etiqueta={textos.nacimiento} ayuda={textos.nacimientoAyuda} error={errores.fechaNacimiento}>
            <Entrada
              {...ariaCampo("fechaNacimiento", errores.fechaNacimiento)}
              type="date"
              autoComplete="bday"
              max={new Date().toISOString().slice(0, 10)}
              value={valor.fechaNacimiento}
              onChange={(e) => poner("fechaNacimiento", e.target.value)}
              onBlur={() => alSalir("fechaNacimiento")}
              className={CONTROL_GRANDE}
            />
          </Campo>

          <Campo id="celular" etiqueta={textos.celular} ayuda={textos.celularAyuda} error={errores.celular}>
            <Entrada {...ariaCampo("celular", errores.celular)} type="tel" inputMode="tel" autoComplete="tel" placeholder="+51 987 654 321" maxLength={18} value={valor.celular} onChange={(e) => poner("celular", soloCelular(e.target.value))} onBlur={() => alSalir("celular")} className={CONTROL_GRANDE} />
          </Campo>
          <Campo id="region" etiqueta={textos.region} error={errores.region}>
            <Desplegable
              {...ariaCampo("region", errores.region)}
              valor={valor.region}
              alCambiar={(region) => poner("region", region)}
              opciones={REGIONES_PERU.map((r) => ({ valor: r.slug, etiqueta: r.nombre }))}
              placeholder={textos.eligeRegion}
              etiqueta={textos.region}
              buscar={textos.buscarRegion}
              sinResultados={textos.sinRegiones}
              className={CONTROL_GRANDE}
            />
          </Campo>
          <Campo id="ciudad" etiqueta={textos.ciudad} error={errores.ciudad}>
            <Entrada {...ariaCampo("ciudad", errores.ciudad)} autoComplete="address-level2" maxLength={80} value={valor.ciudad} onChange={(e) => poner("ciudad", soloNombre(e.target.value))} onBlur={() => alSalir("ciudad")} className={CONTROL_GRANDE} />
          </Campo>
        </div>
      </div>
      <Ficha datos={valor} textos={textos} />
    </section>
  );
}

/** La ficha que verá el equipo, como un carné amarillo inclinado. Solo adorna: la información ya está en el formulario. */
function Ficha({ datos, textos }: { datos: DatosPersonales; textos: Textos }) {
  const anios = edad(datos.fechaNacimiento, new Date());
  const region = REGIONES_PERU.find((r) => r.slug === datos.region)?.nombre;
  const lugar = [datos.ciudad.trim(), region].filter(Boolean).join(", ");
  const nombre = [datos.nombres.trim(), datos.apellidos.trim()].filter(Boolean).join(" ");
  const filas: [string, string | undefined][] = [
    [textos.tipos[datos.tipoDocumento], datos.numeroDocumento || undefined],
    [textos.nacimiento, anios !== null && anios >= 0 && anios < 120 ? interpolar(textos.edad, { n: anios }) : undefined],
    [textos.celular, datos.celular.trim() || undefined],
    [textos.ciudad, lugar || undefined],
  ];
  return (
    <aside aria-hidden className="hidden lg:block">
      <div className="sticky top-28 flex animate-subir flex-col gap-4 [animation-delay:200ms]">
        <div className="-rotate-2 rounded-[1.75rem] bg-inti-500 p-6 text-chicha-950 shadow-[0_6px_0_rgb(0_0_0/0.25)]">
          <p className="text-sm font-extrabold">{textos.ficha}</p>
          <p className={cn("mt-3 min-h-16 text-3xl leading-[0.95] font-black tracking-[-0.04em] text-balance break-words", !nombre && "text-chicha-950/30")}>{nombre || textos.nombres}</p>
          <dl className="mt-5 flex flex-col divide-y divide-chicha-950/15 border-t border-chicha-950/15">
            {filas.map(([etiqueta, v]) => (
              <div key={etiqueta} className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="text-sm font-semibold text-chicha-950/70">{etiqueta}</dt>
                <dd className={cn("truncate text-right font-bold", !v && "text-chicha-950/30")}>{v ?? textos.sinDato}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="flex items-center gap-2 self-center rounded-full bg-superficie px-4 py-2 text-sm font-semibold">
          <LockKeyhole aria-hidden className="size-4 text-inti-400" />
          {textos.privado}
        </p>
      </div>
    </aside>
  );
}
