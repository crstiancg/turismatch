"use client";

import { useEffect, useId, useRef, useState, type DragEvent } from "react";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { botonVariantes } from "@/components/ui/boton";
import { Icono } from "@/components/ui/iconos";
import type { Diccionario } from "@/i18n/diccionarios";
import { interpolar } from "@/lib/formato";
import { TIPOS_IMAGEN } from "@/lib/imagen";
import { cn } from "@/lib/utils";
import { MAXIMO_FOTOS } from "./use-publicaciones";

type Textos = Diccionario["publicaciones"]["formulario"];
export type FotoElegida = { id: number; archivo: File; url: string };

const TIPOS = TIPOS_IMAGEN.split(",");
const focoEntrada = "group-has-[input:focus-visible]/fotos:outline-2 group-has-[input:focus-visible]/fotos:outline-offset-2 group-has-[input:focus-visible]/fotos:outline-lago-500";

/**
 * Las fotos elegidas, con su vista previa local (`blob:`). Cada URL se libera al quitar la foto o al salir:
 * si no, el navegador guarda la imagen en memoria hasta cerrar la pestaña.
 */
export function useFotosElegidas(textos: Textos) {
  const [fotos, setFotos] = useState<FotoElegida[]>([]);
  const [actual, setActual] = useState(0);
  const siguienteId = useRef(0);
  const vigentes = useRef<FotoElegida[]>([]);

  useEffect(() => {
    vigentes.current = fotos;
  }, [fotos]);
  useEffect(() => () => vigentes.current.forEach((f) => URL.revokeObjectURL(f.url)), []);

  const agregar = (archivos: Iterable<File>) => {
    const validos: File[] = [];
    for (const archivo of archivos) {
      if (TIPOS.includes(archivo.type)) validos.push(archivo);
      else toast.error(interpolar(textos.noEsFoto, { nombre: archivo.name }));
    }
    const espacio = MAXIMO_FOTOS - fotos.length;
    if (validos.length > espacio) toast.error(interpolar(textos.maximo, { max: MAXIMO_FOTOS }));
    const nuevas = validos.slice(0, Math.max(0, espacio)).map((archivo) => ({ id: siguienteId.current++, archivo, url: URL.createObjectURL(archivo) }));
    if (nuevas.length === 0) return;
    setFotos([...fotos, ...nuevas]);
    setActual(fotos.length);
  };

  const quitar = (i: number) => {
    URL.revokeObjectURL(fotos[i].url);
    setFotos(fotos.filter((_, j) => j !== i));
    setActual((a) => Math.max(0, a > i || a === fotos.length - 1 ? a - 1 : a));
  };

  // La portada es la primera: pasa al frente y las demás conservan su orden.
  const hacerPortada = (i: number) => {
    setFotos([fotos[i], ...fotos.filter((_, j) => j !== i)]);
    setActual(0);
  };

  return { fotos, actual, setActual, agregar, quitar, hacerPortada };
}

type Props = ReturnType<typeof useFotosElegidas> & { textos: Textos; error?: string; deshabilitado?: boolean };

/** El escenario de las fotos: vacío, es una zona para soltar o elegir; con fotos, la vista previa y sus miniaturas. */
export function ElegirFotos({ fotos, actual, setActual, agregar, quitar, hacerPortada, textos, error, deshabilitado }: Props) {
  const id = useId();
  const [encima, setEncima] = useState(false);
  const elegida = fotos[actual];

  const soltar = (e: DragEvent) => {
    e.preventDefault();
    setEncima(false);
    if (!deshabilitado) agregar(e.dataTransfer.files);
  };
  const zona = {
    onDragOver: (e: DragEvent) => {
      e.preventDefault();
      setEncima(true);
    },
    onDragLeave: () => setEncima(false),
    onDrop: soltar,
  };

  const entrada = (
    <input
      id={id}
      type="file"
      multiple
      accept={TIPOS_IMAGEN}
      disabled={deshabilitado}
      className="sr-only"
      aria-invalid={error ? true : undefined}
      aria-describedby={`${id}-ayuda`}
      onChange={(e) => {
        agregar(e.target.files ?? []);
        // Para que elegir otra vez la misma foto también avise.
        e.target.value = "";
      }}
    />
  );

  return (
    // El campo de archivo está oculto: cuando tiene el foco del teclado, se marca la zona (o el "+") que lo abre.
    <div className="group/fotos flex flex-col gap-3">
      {entrada}
      {!elegida ? (
        <label
          htmlFor={id}
          {...zona}
          className={cn(
            "flex aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed px-6 text-center transition-colors sm:aspect-square",
            focoEntrada,
            encima ? "border-lago-500 bg-lago-50 dark:bg-lago-500/10" : error ? "border-error" : "border-linea hover:border-tinta-suave",
          )}
        >
          <Icono nombre="nuevaFoto" aria-hidden className="size-14 text-tinta" strokeWidth={1.25} />
          <span className="hidden text-xl font-semibold tracking-tight pointer-fine:block">{textos.arrastrar}</span>
          <span className={botonVariantes()}>{textos.elegir}</span>
        </label>
      ) : (
        <div {...zona} className={cn("relative aspect-[4/5] overflow-hidden rounded-3xl bg-superficie sm:aspect-square", encima && "ring-2 ring-lago-500")}>
          {/* eslint-disable-next-line @next/next/no-img-element -- vista previa local (blob:), no pasa por el optimizador */}
          <img src={elegida.url} alt="" className="absolute inset-0 size-full object-contain" />
          {actual === 0 ? (
            <span className="absolute top-3 left-3 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">{textos.portada}</span>
          ) : (
            <button
              type="button"
              onClick={() => hacerPortada(actual)}
              disabled={deshabilitado}
              className="absolute bottom-3 left-3 min-h-9 rounded-full bg-fondo/90 px-4 text-sm font-semibold text-tinta shadow-md backdrop-blur-md hover:bg-fondo"
            >
              {interpolar(textos.usarComoPortada, { n: actual + 1 })}
            </button>
          )}
        </div>
      )}

      {fotos.length > 0 && (
        <ul className="flex gap-2.5 overflow-x-auto px-1 pt-2 pb-1">
          {fotos.map((f, i) => (
            <li key={f.id} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setActual(i)}
                aria-label={interpolar(textos.verFoto, { n: i + 1 })}
                aria-pressed={i === actual}
                className={cn("block size-16 overflow-hidden rounded-xl ring-2 ring-offset-2 ring-offset-fondo transition-shadow", i === actual ? "ring-tinta" : "ring-transparent")}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- vista previa local (blob:) */}
                <img src={f.url} alt="" className="size-full object-cover" />
              </button>
              <button
                type="button"
                onClick={() => quitar(i)}
                disabled={deshabilitado}
                aria-label={interpolar(textos.quitar, { n: i + 1 })}
                // Se ve chica, pero el área para tocarla es más grande.
                className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-tinta text-fondo shadow after:absolute after:-inset-2.5"
              >
                <X aria-hidden className="size-3.5" strokeWidth={3} />
              </button>
            </li>
          ))}
          {fotos.length < MAXIMO_FOTOS && (
            <li className="shrink-0">
              <label
                htmlFor={id}
                title={textos.agregar}
                className={cn("flex size-16 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-linea text-tinta-suave hover:border-tinta-suave hover:text-tinta", focoEntrada)}
              >
                <Plus aria-hidden className="size-6" />
                <span className="sr-only">{textos.agregar}</span>
              </label>
            </li>
          )}
        </ul>
      )}

      {error ? (
        <p id={`${id}-ayuda`} role="alert" className="text-sm text-error">
          {error}
        </p>
      ) : (
        <p id={`${id}-ayuda`} className="text-sm text-tinta-suave">
          {interpolar(textos.fotosAyuda, { max: MAXIMO_FOTOS })}
        </p>
      )}
    </div>
  );
}
