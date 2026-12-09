"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { MapPin } from "lucide-react";
import { useIdioma, useRuta } from "@/components/app/contexto";
import { useNombresIdiomas } from "@/components/app/elegir-idiomas";
import { Avatar } from "@/components/ui/avatar";
import { botonVariantes } from "@/components/ui/boton";
import { Esqueleto } from "@/components/ui/estados";
import { Icono } from "@/components/ui/iconos";
import { MarcaVerificado } from "@/features/anfitriones/insignia-verificado";
import { Presentacion } from "@/features/anfitriones/cabecera-perfil";
import { ChipsCategorias } from "@/features/categorias/chips-categorias";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { interpolar, locale } from "@/lib/formato";
import { REGIONES_PERU } from "@/lib/origen";
import { cn } from "@/lib/utils";

type Textos = Diccionario["perfil"];
export type Cifras = { salidas?: number; proximas?: number; resenas?: number };

/**
 * La cabecera del perfil propio, como la de Instagram (misma rejilla que la del perfil de anfitrión): la foto, el
 * nombre, las cifras, la presentación, de dónde es, sus idiomas y gustos, y las acciones (editar y configuración).
 */
export function CabeceraMiPerfil({
  perfil: p,
  cifras,
  alElegir,
  textos: t,
  textoVerificado,
}: {
  perfil: Esquemas["PerfilPublico"];
  cifras: Cifras;
  alElegir: (pestana: "proximas" | "fuiste") => void;
  textos: Textos;
  textoVerificado: string;
}) {
  const ruta = useRuta();
  const idioma = useIdioma();
  const nombresIdiomas = useNombresIdiomas();
  const region = REGIONES_PERU.find((r) => r.slug === p.region)?.nombre;
  // "Lima, Lima" no: si la ciudad se llama como la región, va una sola vez.
  const deDonde = p.ciudad && region && p.ciudad.trim().toLowerCase() === region.toLowerCase() ? region : [p.ciudad, region].filter(Boolean).join(", ");
  const desde = new Intl.DateTimeFormat(locale(idioma), { month: "long", year: "numeric" }).format(new Date(p.miembroDesde));

  return (
    <header className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3 sm:gap-x-12 sm:gap-y-4 md:gap-x-20">
      <Link href={ruta("/perfil/editar")} aria-label={t.editar} className="col-start-1 row-start-1 self-center rounded-full sm:row-span-4 sm:ml-4 sm:self-start">
        <Avatar nombre={p.nombre} fotoUrl={p.fotoUrl} tamano="perfil" className="ring-2 ring-inti-500 ring-offset-4 ring-offset-fondo" />
      </Link>

      <h1 className="col-span-2 row-start-2 flex min-w-0 items-center gap-2 pt-1 text-lg font-semibold tracking-tight sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:self-end sm:pt-0 sm:text-[1.65rem]">
        <span className="truncate">{p.nombre}</span>
        {p.esAnfitrion && <MarcaVerificado etiqueta={textoVerificado} className="size-5 sm:size-6" />}
      </h1>

      <ul aria-label={t.cifras} className="col-start-2 row-start-1 grid grid-cols-3 gap-x-2 self-center sm:row-start-2 sm:flex sm:gap-10 sm:self-start">
        <Cifra valor={cifras.salidas} etiqueta={cifras.salidas === 1 ? t.salida : t.salidas} alPulsar={() => alElegir("fuiste")} />
        <Cifra valor={cifras.proximas} etiqueta={cifras.proximas === 1 ? t.proxima : t.proximas} alPulsar={() => alElegir("proximas")} />
        <Cifra valor={cifras.resenas} etiqueta={cifras.resenas === 1 ? t.resena : t.resenas} />
      </ul>

      <div className="col-span-2 row-start-3 flex flex-col gap-3 sm:col-span-1 sm:col-start-2">
        {p.bio ? (
          <Presentacion texto={p.bio} textoMas={t.mas} />
        ) : (
          <p className="text-pretty text-tinta-suave">
            {t.sinBio}{" "}
            <Link href={ruta("/perfil/editar")} className="font-semibold text-tinta underline decoration-2 underline-offset-4 hover:decoration-inti-500">
              {t.agregarBio}
            </Link>
          </p>
        )}
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          {deDonde && (
            <span className="inline-flex items-center gap-1">
              <MapPin aria-hidden className="size-4 text-tinta-suave" />
              {deDonde}
            </span>
          )}
          {p.idiomas.length > 0 && (
            <span>
              <span className="text-tinta-suave">{t.habla} </span>
              {nombresIdiomas(p.idiomas)}
            </span>
          )}
        </p>
        <ChipsCategorias codigos={p.intereses} etiqueta={t.gustos} />
        <p className="text-xs text-tinta-suave">{interpolar(t.desde, { fecha: desde })}</p>
      </div>

      <div className="col-span-2 row-start-4 flex gap-2 pt-1 sm:col-span-1 sm:col-start-2 sm:pt-0">
        <Link href={ruta("/perfil/editar")} className={cn(botonVariantes({ variante: "suave" }), "flex-1 px-4 whitespace-nowrap sm:flex-none sm:px-5")}>
          {t.editar}
        </Link>
        {p.esAnfitrion && (
          <Link href={ruta(`/anfitriones/${p.id}`)} className={cn(botonVariantes({ variante: "suave" }), "flex-1 px-4 whitespace-nowrap sm:flex-none sm:px-5")}>
            {t.perfilAnfitrion}
          </Link>
        )}
        {/* En el celular la configuración va en la cabecera; aquí, solo en escritorio (junto a "Editar perfil"). */}
        <Link href={ruta("/perfil/ajustes")} aria-label={t.ajustes} title={t.ajustes} className={cn(botonVariantes({ variante: "suave" }), "hidden shrink-0 px-3.5 lg:inline-flex")}>
          <Icono nombre="ajustes" className="size-5" />
        </Link>
      </div>
    </header>
  );
}

function Cifra({ valor, etiqueta, alPulsar }: { valor: number | undefined; etiqueta: string; alPulsar?: () => void }) {
  const contenido: ReactNode = (
    <>
      {valor === undefined ? <Esqueleto className="h-6 w-8 rounded-md" /> : <span className="text-lg leading-tight font-semibold tabular-nums">{valor}</span>}
      <span className="text-xs text-tinta-suave sm:text-base">{etiqueta}</span>
    </>
  );
  const clases = "flex w-full flex-col items-center rounded-lg text-center sm:w-auto sm:flex-row sm:items-baseline sm:gap-1.5 sm:text-left";
  return (
    <li>
      {alPulsar ? (
        <button type="button" onClick={alPulsar} className={cn(clases, "hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lago-500")}>
          {contenido}
        </button>
      ) : (
        <span className={clases}>{contenido}</span>
      )}
    </li>
  );
}
