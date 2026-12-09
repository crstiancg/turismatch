"use client";

import Link from "next/link";
import { useRuta } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import { botonVariantes } from "@/components/ui/boton";
import { Icono } from "@/components/ui/iconos";
import { useAnfitriones } from "@/features/anfitriones/use-anfitriones";
import { useNombresCategorias } from "@/features/categorias/use-categorias";
import type { Diccionario } from "@/i18n/diccionarios";
import { anilloMarca } from "@/lib/colores-marca";
import { PARAMETRO_PORTADA } from "@/lib/portada";
import { tieneRol, useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";

type Textos = Diccionario["feed"]["lateral"];

/** Columna derecha del inicio en escritorio: quién eres, a quién conocer y cómo sumarte. */
export function ColumnaLateral({ textos }: { textos: Textos }) {
  const ruta = useRuta();
  const { estado, cuenta } = useSesion();
  const anfitriones = useAnfitriones(undefined);
  const categorias = useNombresCategorias();

  return (
    <div className="flex flex-col gap-10">
      {estado === "autenticado" && cuenta ? (
        <Link href={ruta("/perfil")} className="-m-2 flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-superficie">
          <Avatar nombre={cuenta.nombre} fotoUrl={cuenta.fotoUrl} tamano="md" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{cuenta.nombre}</span>
            <span className="block truncate text-xs text-tinta-suave">{textos.verPerfil}</span>
          </span>
        </Link>
      ) : estado === "anonimo" ? (
        <section>
          <h2 className="text-2xl leading-tight font-bold tracking-[-0.02em] text-balance font-stretch-[105%]">{textos.bienvenidaTitulo}</h2>
          <p className="mt-2 text-sm text-pretty text-tinta-suave">{textos.bienvenidaTexto}</p>
          <div className="mt-5 flex gap-2">
            <Link href={ruta("/registro")} className={botonVariantes({ tamano: "sm", variante: "tinta" })}>
              {textos.crearCuenta}
            </Link>
            <Link href={ruta("/ingresar")} className={botonVariantes({ tamano: "sm", variante: "secundario" })}>
              {textos.ingresar}
            </Link>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="lateral-anfitriones">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 id="lateral-anfitriones" className="text-sm font-semibold">
            {textos.anfitriones}
          </h2>
        </div>
        <ul className="-mx-2 flex flex-col gap-1">
          {(anfitriones.data?.content ?? []).slice(0, 6).map((a, i) => (
            <li key={a.id}>
              <Link href={ruta(`/anfitriones/${a.id}`)} className="group flex items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-superficie">
                <Avatar nombre={a.nombre} fotoUrl={a.fotoUrl} tamano="sm" className={cn("ring-2 ring-offset-2 ring-offset-fondo", anilloMarca(i))} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{a.nombre}</span>
                  <span className="block truncate text-xs text-tinta-suave">{categorias(a.categorias).slice(0, 2).join(" · ") || a.idiomas.join(", ")}</span>
                </span>
                <span className="rounded-full bg-superficie px-3 py-1 text-xs font-semibold text-tinta transition-colors duration-200 group-hover:bg-tinta group-hover:text-fondo">{textos.ver}</span>
              </Link>
            </li>
          ))}
          {anfitriones.isPending &&
            Array.from({ length: 4 }, (_, i) => (
              <li key={i} aria-hidden className="flex items-center gap-3">
                <div className="size-8 animate-pulse rounded-full bg-linea" />
                <div className="h-3 w-28 animate-pulse rounded bg-linea" />
              </li>
            ))}
        </ul>
      </section>

      {!tieneRol(cuenta, "ANFITRION") && !tieneRol(cuenta, "ADMIN") && (
        // El momento de color de la columna: el amarillo de la parte para anfitriones de la portada (sin degradado), con el chullo.
        <section className="group relative overflow-hidden rounded-[1.75rem] bg-inti-500 p-6 text-chicha-950">
          <span aria-hidden className="absolute top-5 right-5 inline-flex size-12 -rotate-6 items-center justify-center rounded-2xl bg-chicha-950 transition-transform duration-500 ease-resorte group-hover:rotate-6 group-hover:scale-110">
            <Icono nombre="anfitrion" activo className="size-7 text-inti-400 [&_.stroke-fondo]:stroke-chicha-950" />
          </span>
          <h2 className="relative pr-14 text-lg leading-snug font-extrabold tracking-[-0.02em] text-balance font-stretch-[105%]">{textos.anfitrionTitulo}</h2>
          <p className="relative mt-1.5 max-w-[15rem] text-sm text-pretty text-chicha-950/75">{textos.anfitrionTexto}</p>
          <Link href={ruta("/anfitrion")} className={cn(botonVariantes({ tamano: "sm" }), "relative mt-5 bg-chicha-950 text-white hover:bg-chicha-900")}>
            {textos.anfitrionBoton}
          </Link>
        </section>
      )}
    </div>
  );
}

/** En el celular no hay columna lateral: a quien no tiene cuenta se le invita arriba del feed. */
export function BienvenidaCompacta({ textos }: { textos: Textos }) {
  const ruta = useRuta();
  const estado = useSesion((s) => s.estado);
  if (estado !== "anonimo") return null;
  return (
    <section className="mx-4 flex items-center gap-3 border-y border-linea py-4 sm:mx-0 lg:hidden">
      <p className="min-w-0 flex-1 text-sm text-pretty">
        <span className="font-semibold">{textos.bienvenidaTitulo}</span> <span className="text-tinta-suave">{textos.bienvenidaTexto}</span>{" "}
        <Link href={`${ruta("")}?${PARAMETRO_PORTADA}`} className="font-medium text-lago-600 hover:underline dark:text-lago-400">
          {textos.queEs}
        </Link>
      </p>
      <Link href={ruta("/registro")} className={cn(botonVariantes({ tamano: "sm", variante: "tinta" }), "shrink-0")}>
        {textos.crearCuenta}
      </Link>
    </section>
  );
}
