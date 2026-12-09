"use client";

import { useState } from "react";
import { EyeOff, Plus } from "lucide-react";
import { toast } from "sonner";
import { useComun, useIdioma } from "@/components/app/contexto";
import { Boton } from "@/components/ui/boton";
import { Campo, Entrada, ariaCampo } from "@/components/ui/campo";
import { Dialogo } from "@/components/ui/dialogo";
import { Cargando, ErrorCarga, Vacio } from "@/components/ui/estados";
import { FotoSuave } from "@/components/ui/foto-suave";
import { COLORES_CATEGORIA, LISTA_COLORES, type ColorCategoria } from "@/features/categorias/colores";
import { useAccionesCategoria, useCategoriasAdmin } from "@/features/categorias/use-categorias-admin";
import { nombreCategoria, type Categoria } from "@/features/categorias/use-categorias";
import type { Diccionario } from "@/i18n/diccionarios";
import { ErrorApi, mensajeDeError } from "@/lib/api/errores";
import { interpolar } from "@/lib/formato";
import { TIPOS_IMAGEN } from "@/lib/imagen";
import { cn } from "@/lib/utils";

type Textos = Diccionario["admin"]["categorias"];

/** Categorías (lo que la gente elige al registrarse): fichas como las que ve la gente, y un editor en un diálogo. */
export function CategoriasAdmin({ textos }: { textos: Textos }) {
  const comun = useComun();
  const idioma = useIdioma();
  const categorias = useCategoriasAdmin();
  const [editando, setEditando] = useState<Categoria | "nueva" | null>(null);

  if (categorias.isPending) return <Cargando texto={comun.cargando} />;
  if (categorias.isError) return <ErrorCarga mensaje={mensajeDeError(categorias.error, comun.errorGenerico)} reintentar={() => categorias.refetch()} textoReintentar={comun.reintentar} />;
  const actual = editando === "nueva" ? undefined : (categorias.data.find((c) => c.codigo === editando?.codigo) ?? undefined);

  return (
    <div className="flex flex-col gap-6">
      <Boton onClick={() => setEditando("nueva")} className="self-start">
        <Plus aria-hidden className="size-4" />
        {textos.nueva}
      </Boton>
      {categorias.data.length === 0 ? (
        <Vacio titulo={textos.vacio} />
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categorias.data.map((c) => (
            <li key={c.codigo}>
              <button type="button" onClick={() => setEditando(c)} className="group flex w-full flex-col gap-2 text-left">
                <span className={cn("relative block aspect-[4/5] overflow-hidden rounded-3xl", COLORES_CATEGORIA[c.color].fondo, !c.activa && "opacity-45 grayscale")}>
                  {c.fotoUrl && <FotoSuave src={c.fotoUrl} alt="" fill sizes="(min-width: 1024px) 12rem, 45vw" className="object-cover transition-[scale] duration-500 group-hover:scale-105" />}
                  {!c.activa && (
                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-chicha-950">
                      <EyeOff aria-hidden className="size-3" />
                      {textos.escondida}
                    </span>
                  )}
                </span>
                <span className="px-1">
                  <span className="block font-semibold group-hover:underline">{nombreCategoria(c, idioma)}</span>
                  <span className="block text-xs text-tinta-suave">{interpolar(textos.codigo, { codigo: c.codigo })}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Dialogo
        abierto={editando !== null}
        alCerrar={() => setEditando(null)}
        titulo={actual ? interpolar(textos.editar, { nombre: nombreCategoria(actual, idioma) }) : textos.nueva}
        textoCerrar={comun.cerrar}
      >
        <Editor key={actual?.codigo ?? "nueva"} categoria={actual} alCrear={(c) => setEditando(c)} textos={textos} />
      </Dialogo>
    </div>
  );
}

function Editor({ categoria, alCrear, textos }: { categoria?: Categoria; alCrear: (c: Categoria) => void; textos: Textos }) {
  const comun = useComun();
  const { guardar, subirFoto, quitarFoto } = useAccionesCategoria();
  const [v, setV] = useState({
    nombre: categoria?.nombre ?? "",
    nombreEn: categoria?.nombreEn ?? "",
    detalle: categoria?.detalle ?? "",
    detalleEn: categoria?.detalleEn ?? "",
    color: categoria?.color ?? ("CHICHA" as ColorCategoria),
    orden: String(categoria?.orden ?? 500),
    activa: categoria?.activa ?? true,
  });
  const [errores, setErrores] = useState<Record<string, string>>({});
  const f = textos.campos;
  const cambiar = (campo: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [campo]: e.target.value });

  function enviar(ev: React.FormEvent) {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (v.nombre.trim().length < 2) e.nombre = textos.errores.nombre;
    if (v.nombreEn.trim().length < 2) e.nombreEn = textos.errores.nombre;
    const orden = Number(v.orden);
    if (!Number.isInteger(orden) || orden < 0 || orden > 9999) e.orden = textos.errores.orden;
    setErrores(e);
    if (Object.keys(e).length > 0) return;
    guardar.mutate(
      { codigo: categoria?.codigo, body: { ...v, nombre: v.nombre.trim(), nombreEn: v.nombreEn.trim(), detalle: v.detalle || undefined, detalleEn: v.detalleEn || undefined, orden } },
      {
        onSuccess: (c) => {
          toast.success(categoria ? textos.guardada : textos.creada);
          if (!categoria) alCrear(c);
        },
        onError: (err) => {
          if (err instanceof ErrorApi && Object.keys(err.campos).length > 0) setErrores({ ...err.campos });
          else toast.error(mensajeDeError(err, comun.errorGenerico));
        },
      },
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-5">
      {categoria && (
        <div className="flex items-center gap-4">
          <span className={cn("relative block aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-2xl", COLORES_CATEGORIA[categoria.color].fondo)}>
            {categoria.fotoUrl ? <FotoSuave src={categoria.fotoUrl} alt="" fill sizes="6rem" className="object-cover" /> : null}
          </span>
          <div className="flex flex-col items-start gap-2">
            <label className="inline-flex min-h-9 cursor-pointer items-center rounded-full bg-black/[0.06] px-4 text-sm font-semibold hover:bg-black/10 has-focus-visible:outline-2 has-focus-visible:outline-lago-500 dark:bg-white/10">
              {subirFoto.isPending ? comun.cargando : textos.subirFoto}
              <input
                type="file"
                accept={TIPOS_IMAGEN}
                className="sr-only"
                onChange={(e) => {
                  const foto = e.target.files?.[0];
                  if (foto) subirFoto.mutate({ codigo: categoria.codigo, foto }, { onSuccess: () => toast.success(textos.fotoGuardada), onError: (err) => toast.error(mensajeDeError(err, comun.errorGenerico)) });
                  e.target.value = "";
                }}
              />
            </label>
            {categoria.fotoUrl && (
              <Boton variante="fantasma" tamano="sm" cargando={quitarFoto.isPending} onClick={() => quitarFoto.mutate(categoria.codigo)}>
                {textos.quitarFoto}
              </Boton>
            )}
            <p className="text-xs text-tinta-suave">{f.fotoAyuda}</p>
          </div>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="cat-nombre" etiqueta={f.nombre} error={errores.nombre}>
          <Entrada maxLength={60} value={v.nombre} onChange={cambiar("nombre")} {...ariaCampo("cat-nombre", errores.nombre)} />
        </Campo>
        <Campo id="cat-nombre-en" etiqueta={f.nombreEn} error={errores.nombreEn}>
          <Entrada maxLength={60} value={v.nombreEn} onChange={cambiar("nombreEn")} {...ariaCampo("cat-nombre-en", errores.nombreEn)} />
        </Campo>
        <Campo id="cat-detalle" etiqueta={f.detalle} ayuda={f.detalleAyuda} error={errores.detalle}>
          <Entrada maxLength={120} value={v.detalle} onChange={cambiar("detalle")} {...ariaCampo("cat-detalle", errores.detalle)} />
        </Campo>
        <Campo id="cat-detalle-en" etiqueta={f.detalleEn} error={errores.detalleEn}>
          <Entrada maxLength={120} value={v.detalleEn} onChange={cambiar("detalleEn")} {...ariaCampo("cat-detalle-en", errores.detalleEn)} />
        </Campo>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{f.color}</legend>
        <div className="flex flex-wrap gap-2">
          {LISTA_COLORES.map((color) => (
            <label key={color} className={cn("size-10 cursor-pointer rounded-full ring-offset-2 ring-offset-fondo has-checked:ring-3 has-focus-visible:outline-2 has-focus-visible:outline-lago-500", COLORES_CATEGORIA[color].fondo, COLORES_CATEGORIA[color].anillo)}>
              <input type="radio" name="cat-color" value={color} checked={v.color === color} onChange={() => setV({ ...v, color })} className="sr-only" aria-label={color.toLowerCase()} />
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="cat-orden" etiqueta={f.orden} ayuda={f.ordenAyuda} error={errores.orden}>
          <Entrada type="number" inputMode="numeric" min={0} max={9999} value={v.orden} onChange={cambiar("orden")} {...ariaCampo("cat-orden", errores.orden)} />
        </Campo>
        <label className="flex cursor-pointer items-start gap-3 pt-7">
          <input type="checkbox" checked={v.activa} onChange={(e) => setV({ ...v, activa: e.target.checked })} className="mt-1 size-4 accent-lago-500" />
          <span>
            <span className="block text-sm font-medium">{f.activa}</span>
            <span className="block text-sm text-tinta-suave">{f.activaAyuda}</span>
          </span>
        </label>
      </div>
      <Boton type="submit" cargando={guardar.isPending} className="self-start">
        {categoria ? textos.guardar : textos.crear}
      </Boton>
    </form>
  );
}
