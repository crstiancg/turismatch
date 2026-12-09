"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Search } from "lucide-react";
import { useComun, useIdioma, useRuta } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import { Boton } from "@/components/ui/boton";
import { Entrada } from "@/components/ui/campo";
import { ErrorCarga, Esqueleto, Vacio } from "@/components/ui/estados";
import { FilaDesplazable } from "@/components/ui/fila-desplazable";
import { FotoSuave } from "@/components/ui/foto-suave";
import { Paginacion } from "@/components/ui/paginacion";
import { COLORES_CATEGORIA } from "@/features/categorias/colores";
import { IconoCategoria } from "@/features/categorias/icono-categoria";
import { nombreCategoria, useCategorias, useCategoriasDe } from "@/features/categorias/use-categorias";
import { REGIONES } from "@/features/portada/regiones";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { mensajeDeError } from "@/lib/api/errores";
import { interpolar, locale } from "@/lib/formato";
import { REGIONES_PERU } from "@/lib/origen";
import { useFiltrosUrl } from "@/lib/use-filtros-url";
import { cn } from "@/lib/utils";
import { BotonSeguir } from "./boton-seguir";
import { MarcaVerificado } from "./insignia-verificado";
import { useBuscarAnfitriones, usePortadas } from "./use-anfitriones";

type Textos = Diccionario["anfitriones"];
type Tarjeta = Esquemas["AnfitrionTarjeta"];
type Portada = Esquemas["PortadaPublicacion"];

const POR_PAGINA = 12;

/**
 * Todos los anfitriones, cada uno con sus últimas fotos (como la búsqueda de diseñadores de Dribbble: la persona y su
 * trabajo). Primero los de tu región, luego el resto, los más seguidos antes. Se filtra por nombre y por categoría;
 * los filtros van en la URL (`?q=`, `?categoria=`).
 */
export function BuscarAnfitriones({ textos }: { textos: Textos }) {
  const comun = useComun();
  const filtros = useFiltrosUrl();
  const q = filtros.leer("q") ?? "";
  const categoria = filtros.leer("categoria") ?? undefined;
  const pagina = Number(filtros.leer("pagina") ?? 0) || 0;
  const [texto, setTexto] = useState(q);
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  const busqueda = useBuscarAnfitriones({ q: q.trim(), categoria, pagina, tamano: POR_PAGINA });
  const anfitriones = busqueda.data?.content ?? [];
  const portadas = usePortadas(anfitriones.map((a) => a.id));
  const t = textos.buscar;

  // Se busca cuando deja de escribir un momento, no con cada letra.
  const alEscribir = (valor: string) => {
    setTexto(valor);
    clearTimeout(espera.current);
    espera.current = setTimeout(() => filtros.cambiar({ q: valor.trim() || null, pagina: null }), 300);
  };
  const limpiar = () => {
    setTexto("");
    filtros.cambiar({ q: null, categoria: null, pagina: null });
  };

  const cerca = anfitriones.filter((a) => a.cercania);
  const resto = anfitriones.filter((a) => !a.cercania);
  const hayFiltros = Boolean(q || categoria);

  return (
    <>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
        <label htmlFor="buscar-anfitrion" className="sr-only">
          {t.etiqueta}
        </label>
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-tinta-suave" />
        <Entrada id="buscar-anfitrion" type="search" value={texto} onChange={(e) => alEscribir(e.target.value)} placeholder={t.placeholder} autoComplete="off" className="min-h-12 rounded-full pl-12 text-base" />
      </form>
      <FiltroCategorias elegida={categoria} alElegir={(c) => filtros.cambiar({ categoria: c ?? null, pagina: null })} textos={t} />

      {busqueda.isPending ? (
        <ListaCargando />
      ) : busqueda.isError ? (
        <ErrorCarga mensaje={mensajeDeError(busqueda.error, comun.errorGenerico)} reintentar={() => void busqueda.refetch()} textoReintentar={comun.reintentar} />
      ) : anfitriones.length === 0 ? (
        <Vacio
          titulo={q ? interpolar(t.sinResultados, { texto: q }) : hayFiltros ? t.sinCategoria : t.vacio}
          texto={hayFiltros ? t.sinResultadosAyuda : undefined}
          accion={
            hayFiltros && (
              <Boton variante="secundario" onClick={limpiar}>
                {t.limpiar}
              </Boton>
            )
          }
        />
      ) : (
        <div aria-busy={busqueda.isFetching} className={cn("flex flex-col gap-12 transition-opacity", busqueda.isPlaceholderData && "opacity-60")}>
          {cerca.length > 0 && <Grupo titulo={t.cercaDeTi} ayuda={t.cercaDeTiAyuda} anfitriones={cerca} portadas={portadas.data} textos={textos} />}
          {resto.length > 0 && <Grupo titulo={cerca.length > 0 || pagina > 0 ? t.mas : undefined} anfitriones={resto} portadas={portadas.data} textos={textos} desde={cerca.length} />}
          <Paginacion pagina={pagina} totalPaginas={busqueda.data.totalPages} alCambiar={(p) => filtros.cambiar({ pagina: p ? String(p) : null })} anterior={comun.anterior} siguiente={comun.siguiente} />
        </div>
      )}
    </>
  );
}

/** «Todos» y una píldora por categoría, con su ícono y su color; la elegida se llena de su color. Desliza en el celular. */
function FiltroCategorias({ elegida, alElegir, textos: t }: { elegida: string | undefined; alElegir: (c: string | undefined) => void; textos: Textos["buscar"] }) {
  const idioma = useIdioma();
  const comun = useComun();
  const { data: categorias } = useCategorias();
  const pildora = "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-[background-color,color,scale] duration-200 ease-resorte active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lago-500";
  const apagada = "bg-black/[0.05] text-tinta hover:bg-black/10 dark:bg-white/[0.07] dark:hover:bg-white/[0.12]";
  return (
    <div className="-mx-4 mt-4 mb-10 sm:mx-0">
      <FilaDesplazable etiqueta={t.porCategoria} textos={{ anterior: comun.verAnteriores, siguiente: comun.verMas }} className="gap-2 px-4 sm:px-0">
        <li className="shrink-0">
          <button type="button" aria-pressed={!elegida} onClick={() => alElegir(undefined)} className={cn(pildora, !elegida ? "bg-tinta text-fondo" : apagada)}>
            {t.todos}
          </button>
        </li>
        {(categorias ?? []).map((c) => {
          const activa = elegida === c.codigo;
          const color = COLORES_CATEGORIA[c.color];
          return (
            <li key={c.codigo} className="shrink-0">
              <button type="button" aria-pressed={activa} onClick={() => alElegir(activa ? undefined : c.codigo)} className={cn(pildora, "pl-2", activa ? cn(color.fondo, color.tinta) : apagada)}>
                <span aria-hidden className={cn("inline-flex size-7 items-center justify-center rounded-full", activa ? "bg-white/20" : cn(color.fondo, color.tinta))}>
                  <IconoCategoria codigo={c.codigo} className="size-4" strokeWidth={2.25} />
                </span>
                {nombreCategoria(c, idioma)}
              </button>
            </li>
          );
        })}
      </FilaDesplazable>
    </div>
  );
}

function Grupo({ titulo, ayuda, anfitriones, portadas, textos, desde = 0 }: { titulo?: string; ayuda?: string; anfitriones: Tarjeta[]; portadas: Record<string, Portada[]> | undefined; textos: Textos; desde?: number }) {
  return (
    <section>
      {titulo && (
        <header className="mb-2">
          <h2 className="text-2xl font-bold tracking-tight">{titulo}</h2>
          {ayuda && <p className="mt-1 text-tinta-suave">{ayuda}</p>}
        </header>
      )}
      <ul className="divide-y divide-linea">
        {anfitriones.map((a, i) => (
          <FilaAnfitrion key={a.id} anfitrion={a} portadas={portadas?.[a.id]} cargandoFotos={!portadas} retraso={(desde + i) * 60} textos={textos} />
        ))}
      </ul>
    </section>
  );
}

/** Color de tejido de la región (el de la portada); las que la portada no presenta, en neutro. */
function colorRegion(slug: string | null | undefined) {
  const r = REGIONES.find((x) => x.slug === slug);
  return r ? cn(r.fondo, r.tinta) : "bg-black/[0.06] text-tinta dark:bg-white/10";
}

/**
 * Un anfitrión: quién es a la izquierda (foto, nombre, región en su color, cifras y Seguir) y sus últimas cuatro fotos
 * a la derecha, grandes. En el celular, las fotos van debajo de borde a borde, rectas, como la rejilla de un perfil.
 */
function FilaAnfitrion({ anfitrion: a, portadas, cargandoFotos, retraso, textos }: { anfitrion: Tarjeta; portadas: Portada[] | undefined; cargandoFotos: boolean; retraso: number; textos: Textos }) {
  const ruta = useRuta();
  const idioma = useIdioma();
  const t = textos.buscar;
  const perfil = ruta(`/anfitriones/${a.id}`);
  const region = REGIONES_PERU.find((r) => r.slug === a.region)?.nombre;
  const categorias = useCategoriasDe(a.categorias);
  const seguidores = interpolar(a.seguidores === 1 ? t.unSeguidor : t.seguidores, {
    n: new Intl.NumberFormat(locale(idioma), { notation: "compact" }).format(a.seguidores),
  });
  const fotos = portadas ?? [];

  return (
    <li className="grid animate-aparecer gap-4 py-6 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-8 lg:py-8" style={{ animationDelay: `${Math.min(retraso, 600)}ms` }}>
      <div className="flex min-w-0 items-center gap-3 lg:flex-col lg:items-start lg:gap-4">
        <Link href={perfil} className="group flex min-w-0 flex-1 items-center gap-3 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lago-500 lg:w-full lg:flex-none lg:gap-4">
          <Avatar nombre={a.nombre} fotoUrl={a.fotoUrl} tamano="ml" className="transition-transform duration-300 ease-resorte group-hover:scale-105" />
          <span className="flex min-w-0 flex-col gap-1.5">
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-[1.05rem] leading-tight font-bold group-hover:underline lg:line-clamp-2 lg:text-lg lg:whitespace-normal">{a.nombre}</span>
              <MarcaVerificado etiqueta={textos.verificado} className="size-4 shrink-0" />
            </span>
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-tinta-suave">
              {region && <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", colorRegion(a.region))}>{region}</span>}
              {a.seguidores > 0 && <span className="tabular-nums">{seguidores}</span>}
            </span>
          </span>
        </Link>
        <BotonSeguir anfitrionId={a.id} nombre={a.nombre} sigues={a.sigues} tamano="sm" className="shrink-0 px-5 lg:hidden" textos={textos.seguir} />
        <div className="hidden flex-col gap-4 lg:flex">
          {a.cercania === "CONOCE_TU_REGION" ? (
            <p className="text-sm font-semibold text-violeta-500 dark:text-inti-400">{t.conoceTuRegion}</p>
          ) : (
            <p className="line-clamp-2 text-sm leading-relaxed text-tinta-suave">{a.presentacion}</p>
          )}
          {categorias.length > 0 && (
            <ul aria-label={textos.publico.especialidades} className="flex flex-wrap gap-1.5">
              {categorias.map((c) => (
                <li key={c.codigo} title={c.texto} className={cn("inline-flex size-8 items-center justify-center rounded-full", COLORES_CATEGORIA[c.color].fondo, COLORES_CATEGORIA[c.color].tinta)}>
                  <IconoCategoria codigo={c.codigo} className="size-4" strokeWidth={2} />
                  <span className="sr-only">{c.texto}</span>
                </li>
              ))}
            </ul>
          )}
          <BotonSeguir anfitrionId={a.id} nombre={a.nombre} sigues={a.sigues} className="self-start px-7" textos={textos.seguir} />
        </div>
      </div>

      {cargandoFotos ? (
        <div className="-mx-4 grid grid-cols-3 gap-0.5 sm:mx-0 sm:gap-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Esqueleto key={i} className={cn("aspect-[4/5] rounded-none sm:rounded-2xl", i === 3 && "hidden lg:block")} />
          ))}
        </div>
      ) : fotos.length === 0 ? (
        <p className="text-sm text-tinta-suave lg:self-center">{t.sinFotos}</p>
      ) : (
        <ul aria-label={interpolar(t.fotosDe, { nombre: a.nombre })} className="-mx-4 grid grid-cols-3 gap-0.5 sm:mx-0 sm:gap-2 lg:grid-cols-4">
          {fotos.map((f, i) => (
            <li key={f.publicacionId} className={cn(i === 3 && "hidden lg:block")}>
              <Link href={`${perfil}?p=${f.publicacionId}`} className="group/foto relative block aspect-[4/5] overflow-hidden bg-superficie focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lago-500 sm:rounded-2xl">
                <FotoSuave src={f.fotoUrl} alt={interpolar(t.fotoDe, { nombre: a.nombre })} fill sizes="(min-width: 1024px) 220px, 33vw" className="object-cover transition-transform duration-500 ease-salida group-hover/foto:scale-[1.06]" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function ListaCargando() {
  return (
    <ul aria-hidden className="divide-y divide-linea">
      {Array.from({ length: 3 }, (_, i) => (
        <li key={i} className="grid gap-4 py-8 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-8">
          <div className="flex items-center gap-3 lg:flex-col lg:items-start">
            <Esqueleto className="size-16 rounded-full" />
            <span className="flex flex-1 flex-col gap-2">
              <Esqueleto className="h-4 w-40 rounded-md" />
              <Esqueleto className="h-3 w-24 rounded-md" />
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, j) => (
              <Esqueleto key={j} className={cn("aspect-[4/5] rounded-2xl", j === 3 && "hidden lg:block")} />
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
