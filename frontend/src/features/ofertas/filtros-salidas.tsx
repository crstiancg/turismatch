"use client";

import { useMemo, type MouseEvent, type ReactNode } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { useIdioma } from "@/components/app/contexto";
import { chipFiltro } from "@/components/ui/chip-filtro";
import { Icono, type NombreIcono } from "@/components/ui/iconos";
import { MenuEmergente } from "@/components/ui/menu-emergente";
import { COLORES_CATEGORIA } from "@/features/categorias/colores";
import { IconoCategoria } from "@/features/categorias/icono-categoria";
import { nombreCategoria, useCategorias } from "@/features/categorias/use-categorias";
import { useRegiones } from "@/features/lugares/use-lugares";
import { colorDeRegion } from "@/features/portada/regiones";
import type { Diccionario } from "@/i18n/diccionarios";
import { claveDia, desdeClave, proximosDias } from "@/lib/dias";
import { locale } from "@/lib/formato";
import { useMedia } from "@/lib/use-media";
import { cn } from "@/lib/utils";

type Textos = Diccionario["ofertas"]["explorar"];

/** Lo elegido en la búsqueda de salidas y cómo cambiarlo (el estado vive en la URL, ver `ExplorarOfertas`). */
export type Filtros = {
  cuando: string | null;
  region: string | null;
  categoria: string | undefined;
  cerca: boolean;
  buscandoUbicacion: boolean;
  elegirCuando: (c: string | null) => void;
  elegirRegion: (slug: string | null) => void;
  elegirCategoria: (c: string | undefined) => void;
  alternarCerca: () => void;
};

const DIAS_A_LA_VISTA = 21;

/** Elegir una opción cierra su panel. */
function cerrar(e: MouseEvent<HTMLElement>) {
  e.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
}

function useHoy() {
  return useMemo(() => {
    const ahora = new Date();
    return new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  }, []);
}

/** El texto de lo elegido en "cuándo": Hoy, Mañana, Este finde o "sáb 12 dic". */
function useNombreCuando(textos: Textos) {
  const idioma = useIdioma();
  const hoy = useHoy();
  const corto = new Intl.DateTimeFormat(locale(idioma), { weekday: "short", day: "numeric", month: "short" });
  return (cuando: string | null) => {
    if (!cuando) return null;
    if (cuando === "finde") return textos.esteFinde;
    const dia = desdeClave(cuando);
    if (!dia) return null;
    const diferencia = Math.round((dia.getTime() - hoy.getTime()) / 86_400_000);
    return diferencia === 0 ? textos.hoy : diferencia === 1 ? textos.manana : corto.format(dia).replaceAll(".", "");
  };
}

// ─────────── Las opciones de cada panel ───────────

const claseOpcion =
  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[0.95rem] transition-colors hover:bg-superficie focus-visible:bg-superficie focus-visible:outline-none";

function Opcion({ activa, icono, children, onClick }: { activa: boolean; icono?: ReactNode; children: ReactNode; onClick: (e: MouseEvent<HTMLButtonElement>) => void }) {
  return (
    <button type="button" aria-pressed={activa} onClick={onClick} className={cn(claseOpcion, activa && "font-semibold")}>
      {icono}
      <span className="flex-1">{children}</span>
      {activa && <Check aria-hidden className="size-4 text-violeta-500 dark:text-inti-400" strokeWidth={2.5} />}
    </button>
  );
}

function Titulo({ children }: { children: ReactNode }) {
  return <p className="px-3 pt-2 pb-1 text-xs font-semibold text-tinta-suave">{children}</p>;
}

/** Cuándo: atajos (cualquier día, hoy, mañana, este finde) y, debajo, los próximos días para elegir uno. */
function OpcionesCuando({ f, textos }: { f: Filtros; textos: Textos }) {
  const idioma = useIdioma();
  const hoy = useHoy();
  const dias = useMemo(() => proximosDias(hoy, DIAS_A_LA_VISTA), [hoy]);
  const semana = new Intl.DateTimeFormat(locale(idioma), { weekday: "narrow" });
  const completo = new Intl.DateTimeFormat(locale(idioma), { weekday: "long", day: "numeric", month: "long" });
  const elegir = (c: string | null) => (e: MouseEvent<HTMLButtonElement>) => {
    f.elegirCuando(c);
    cerrar(e);
  };
  return (
    <div>
      <Opcion activa={!f.cuando} onClick={elegir(null)}>{textos.cualquierDia}</Opcion>
      <Opcion activa={f.cuando === claveDia(hoy)} onClick={elegir(claveDia(hoy))}>{textos.hoy}</Opcion>
      <Opcion activa={f.cuando === claveDia(dias[1])} onClick={elegir(claveDia(dias[1]))}>{textos.manana}</Opcion>
      <Opcion activa={f.cuando === "finde"} onClick={elegir("finde")}>{textos.esteFinde}</Opcion>
      <Titulo>{textos.otroDia}</Titulo>
      <div className="grid grid-cols-7 gap-1 px-1 pb-1">
        {dias.map((d) => {
          const clave = claveDia(d);
          const activo = f.cuando === clave;
          const finDeSemana = d.getDay() === 0 || d.getDay() === 6;
          return (
            <button
              key={clave}
              type="button"
              aria-pressed={activo}
              aria-label={completo.format(d)}
              onClick={elegir(activo ? null : clave)}
              className={cn(
                "flex aspect-square flex-col items-center justify-center rounded-xl leading-none transition-colors focus-visible:outline-2 focus-visible:outline-lago-500",
                activo ? "bg-violeta-500 text-white dark:bg-inti-400 dark:text-chicha-950" : "hover:bg-superficie",
              )}
            >
              <span className={cn("text-[0.65rem] font-semibold", !activo && (finDeSemana ? "text-violeta-500 dark:text-inti-400" : "text-tinta-suave"))}>{semana.format(d)}</span>
              <span className="mt-1 text-[0.95rem] font-bold">{d.getDate()}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Dónde: "Cerca de mí" y las regiones del catálogo, cada una con su punto de color de tejido. */
function OpcionesDonde({ f, textos }: { f: Filtros; textos: Textos }) {
  const { data: regiones } = useRegiones();
  return (
    <div>
      <Opcion activa={f.cerca} icono={<Icono nombre="lugares" className={cn("size-5", f.buscandoUbicacion && "animate-pulse")} />} onClick={(e) => { f.alternarCerca(); cerrar(e); }}>
        {textos.cercaDeMi}
      </Opcion>
      <Opcion activa={!f.cerca && !f.region} onClick={(e) => { f.elegirRegion(null); cerrar(e); }}>{textos.todoElPeru}</Opcion>
      <Titulo>{textos.regiones}</Titulo>
      <div className="grid grid-cols-2">
        {(regiones ?? []).map((r) => {
          const color = colorDeRegion(r.slug);
          return (
            <Opcion key={r.slug} activa={f.region === r.slug} icono={<span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", color ? color.fondo : "bg-tinta-suave")} />} onClick={(e) => { f.elegirRegion(f.region === r.slug ? null : r.slug); cerrar(e); }}>
              {r.nombre}
            </Opcion>
          );
        })}
      </div>
    </div>
  );
}

/** Qué: las categorías, con su ícono en su color. */
function OpcionesQue({ f, textos }: { f: Filtros; textos: Textos }) {
  const idioma = useIdioma();
  const { data: categorias } = useCategorias();
  return (
    <div>
      <Opcion activa={!f.categoria} onClick={(e) => { f.elegirCategoria(undefined); cerrar(e); }}>{textos.todoTipo}</Opcion>
      <div className="grid grid-cols-2">
        {(categorias ?? []).map((c) => {
          const color = COLORES_CATEGORIA[c.color];
          return (
            <Opcion
              key={c.codigo}
              activa={f.categoria === c.codigo}
              icono={
                <span aria-hidden className={cn("inline-flex size-7 shrink-0 items-center justify-center rounded-full", color.fondo, color.tinta)}>
                  <IconoCategoria codigo={c.codigo} className="size-4" strokeWidth={2.25} />
                </span>
              }
              onClick={(e) => { f.elegirCategoria(f.categoria === c.codigo ? undefined : c.codigo); cerrar(e); }}
            >
              {nombreCategoria(c, idioma)}
            </Opcion>
          );
        })}
      </div>
    </div>
  );
}

// ─────────── Los tres botones ───────────

function BotonDesplegable({ icono, texto, valor, ancho, children }: { icono: NombreIcono; texto: string; valor: string | null; ancho: string; children: ReactNode }) {
  const celular = !useMedia("(min-width: 640px)");
  return (
    <MenuEmergente
      etiqueta={texto}
      alineacion="inicio"
      hoja={celular}
      className={cn("max-h-[75dvh] overflow-y-auto", !celular && cn("p-2", ancho))}
      disparador={(props) => (
        <button type="button" {...props} className={cn(chipFiltro({ activa: Boolean(valor), neutra: true }), "shrink-0 pl-3.5")}>
          <Icono nombre={icono} className="size-[1.15rem] shrink-0" />
          <span className="max-w-32 truncate">{valor ?? texto}</span>
          <ChevronDown aria-hidden className="-mr-1 hidden size-4 opacity-60 sm:block" />
        </button>
      )}
    >
      {celular && <span aria-hidden className="mx-auto mb-2 block h-1 w-10 rounded-full bg-linea" />}
      {children}
    </MenuEmergente>
  );
}

/**
 * Buscar salidas sin mostrarlo todo de golpe (como Airbnb o Google): tres botones, Cuándo · Dónde · Qué, que abren
 * su panel (una hoja desde abajo en el celular) y, ya elegido, muestran lo elegido. "Quitar filtros" al lado.
 */
export function FiltrosSalidas({ f, textos, alLimpiar }: { f: Filtros; textos: Textos; alLimpiar?: () => void }) {
  const idioma = useIdioma();
  const { data: regiones } = useRegiones();
  const { data: categorias } = useCategorias();
  const nombreCuando = useNombreCuando(textos);
  const region = f.cerca ? textos.cercaDeMi : (regiones?.find((r) => r.slug === f.region)?.nombre ?? null);
  const categoria = categorias?.find((c) => c.codigo === f.categoria);
  return (
    <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 scrollbar-none sm:mx-0 sm:flex-wrap sm:px-0">
      <BotonDesplegable icono="fecha" texto={textos.cuando} valor={nombreCuando(f.cuando)} ancho="w-80">
        <OpcionesCuando f={f} textos={textos} />
      </BotonDesplegable>
      <BotonDesplegable icono="lugares" texto={textos.donde} valor={region} ancho="w-96">
        <OpcionesDonde f={f} textos={textos} />
      </BotonDesplegable>
      <BotonDesplegable icono="explorar" texto={textos.que} valor={categoria ? nombreCategoria(categoria, idioma) : null} ancho="w-[28rem]">
        <OpcionesQue f={f} textos={textos} />
      </BotonDesplegable>
      {alLimpiar && (
        <button type="button" onClick={alLimpiar} className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full px-2 text-sm font-semibold text-tinta-suave hover:text-tinta focus-visible:outline-2 focus-visible:outline-lago-500">
          <X aria-hidden className="size-4" />
          {textos.limpiar}
        </button>
      )}
    </div>
  );
}
