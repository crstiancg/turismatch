"use client";

import Link from "next/link";
import { useRuta } from "@/components/app/contexto";
import { Marca } from "@/components/app/marca";
import { BotonTema } from "@/components/app/selector-tema";
import type { Diccionario } from "@/i18n/diccionarios";
import { useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";
import { ANCHO } from "./partes";

type Textos = Diccionario["portada"]["cabecera"];
type TextosTema = Pick<Diccionario["nav"], "tema" | "temaSistema" | "temaClaro" | "temaOscuro" | "cambiarTema">;

const BOTON = "inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold transition-[background-color,scale] duration-200 ease-resorte active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-inti-400";

/** Barra fija en el morado de la marca (igual en claro y oscuro): la marca, las secciones y las dos puertas. */
export function CabeceraPortada({ textos, textosTema }: { textos: Textos; textosTema: TextosTema }) {
  const ruta = useRuta();
  const autenticado = useSesion((s) => s.estado === "autenticado");
  const secciones = [
    { href: "#regiones", texto: textos.regiones },
    { href: "#como-funciona", texto: textos.comoFunciona },
    { href: "#gente", texto: textos.gente },
    { href: "#preguntas", texto: textos.preguntas },
  ];

  return (
    <header className="sticky top-0 z-40 bg-chicha-900 text-white">
      <div className={cn(ANCHO, "flex h-16 items-center gap-1 sm:gap-2")}>
        {/* Sin prefetch: para quien ya conoce el sitio, la raíz lleva al inicio (lo decide el proxy en cada visita). */}
        <Link href={ruta("")} prefetch={false} aria-label="turismomach" className="mr-auto rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-inti-400">
          <Marca sobreColor />
        </Link>
        <nav aria-label={textos.secciones} className="mr-2 hidden lg:block">
          <ul className="flex items-center">
            {secciones.map((s) => (
              <li key={s.href}>
                <a href={s.href} className="rounded-full px-3.5 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white">
                  {s.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <BotonTema textos={textosTema} className="hidden text-white hover:bg-white/10 focus-visible:outline-inti-400 sm:inline-flex" />
        {autenticado ? (
          <Link href={ruta("/inicio")} className={cn(BOTON, "bg-inti-500 text-chicha-950 hover:bg-inti-400")}>
            {textos.irAlInicio}
          </Link>
        ) : (
          <>
            <Link href={ruta("/ingresar")} className={cn(BOTON, "px-3 hover:bg-white/10")}>
              {textos.ingresar}
            </Link>
            <Link href={ruta("/registro")} className={cn(BOTON, "bg-inti-500 text-chicha-950 hover:bg-inti-400")}>
              {textos.unete}
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
