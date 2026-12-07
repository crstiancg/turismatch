"use client";

import Link from "next/link";
import { useRuta } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import { botonVariantes } from "@/components/ui/boton";
import { useAnfitriones } from "@/features/anfitriones/use-anfitriones";
import { ListaLugares } from "./lugares-del-lago";
import type { Diccionario } from "@/i18n/diccionarios";
import { tieneRol, useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";

type Textos = Diccionario["feed"]["lateral"];

/** Columna derecha del inicio en escritorio: los lugares (con su altitud), a quién conocer y cómo sumarte. */
export function ColumnaLateral({ textos }: { textos: Textos }) {
  const ruta = useRuta();
  const { estado, cuenta } = useSesion();
  const anfitriones = useAnfitriones(undefined);

  return (
    <div className="flex flex-col gap-10">
      {estado === "anonimo" && (
        <section>
          <h2 className="font-serif text-[1.75rem] leading-[1.1] text-balance">{textos.bienvenidaTitulo}</h2>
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
      )}

      <ListaLugares titulo={textos.lugares} verTodos={textos.verTodos} />

      <section aria-labelledby="lateral-anfitriones">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 id="lateral-anfitriones" className="text-sm font-semibold">
            {textos.anfitriones}
          </h2>
        </div>
        <ul className="flex flex-col gap-0.5">
          {(anfitriones.data?.content ?? []).slice(0, 6).map((a) => (
            <li key={a.id}>
              <Link href={ruta(`/anfitriones/${a.id}`)} className="group -mx-2 flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-tinta/[0.04]">
                <Avatar nombre={a.nombre} fotoUrl={a.fotoUrl} tamano="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{a.nombre}</span>
                  <span className="block truncate text-xs text-tinta-suave">{a.especialidades.slice(0, 2).join(" · ") || a.idiomas.join(", ")}</span>
                </span>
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
        <section className="border-t border-linea pt-8">
          <h2 className="text-base font-semibold tracking-tight text-balance">{textos.anfitrionTitulo}</h2>
          <p className="mt-1 text-sm text-pretty text-tinta-suave">{textos.anfitrionTexto}</p>
          <Link href={ruta("/anfitrion")} className={cn(botonVariantes({ variante: "secundario", tamano: "sm" }), "mt-4")}>
            {textos.anfitrionBoton}
          </Link>
        </section>
      )}

      <p className="text-xs text-tinta-suave">{textos.pie}</p>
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
        <span className="font-semibold">{textos.bienvenidaTitulo}</span> <span className="text-tinta-suave">{textos.bienvenidaTexto}</span>
      </p>
      <Link href={ruta("/registro")} className={cn(botonVariantes({ tamano: "sm", variante: "tinta" }), "shrink-0")}>
        {textos.crearCuenta}
      </Link>
    </section>
  );
}
