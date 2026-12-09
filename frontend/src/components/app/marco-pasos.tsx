"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { useRuta } from "@/components/app/contexto";
import { Marca } from "@/components/app/marca";
import { interpolar } from "@/lib/formato";
import { cn } from "@/lib/utils";

/**
 * El marco de los flujos por pasos a pantalla completa (bienvenida, ser anfitrión): la marca y la barra de progreso
 * arriba, el contenido al centro y los botones fijos abajo. Sin `paso`, la cabecera va sin barra (pantallas de estado).
 * Con `salida`, una ✕ arriba a la derecha para dejar el flujo.
 */
export function MarcoPasos({
  paso,
  total,
  textoPaso,
  pie,
  salida,
  children,
}: {
  paso?: number;
  total: number;
  /** "Paso {n} de {total}" */
  textoPaso: string;
  pie?: ReactNode;
  salida?: { href: string; etiqueta: string };
  children: ReactNode;
}) {
  const ruta = useRuta();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 bg-fondo">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-5 px-5 sm:px-8">
          <Link href={`${ruta("")}?portada`} aria-label="turismomach" className="rounded-xl">
            <Marca sobreColor compacta className="sm:hidden" />
            <Marca sobreColor className="hidden sm:inline-flex" />
          </Link>
          {paso !== undefined && (
            <>
              <div className="flex flex-1 items-center gap-1.5" aria-hidden>
                {Array.from({ length: total }, (_, i) => (
                  <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <span className={cn("block h-full rounded-full bg-inti-500 transition-[width] duration-700 ease-salida", i <= paso ? "w-full" : "w-0")} />
                  </span>
                ))}
              </div>
              <p className="shrink-0 text-sm font-semibold text-tinta-suave" aria-live="polite">
                {interpolar(textoPaso, { n: paso + 1, total })}
              </p>
            </>
          )}
          {salida && (
            <Link
              href={salida.href}
              aria-label={salida.etiqueta}
              title={salida.etiqueta}
              className="-mr-2.5 ml-auto inline-flex size-11 shrink-0 items-center justify-center rounded-full text-tinta transition-[background-color,scale] duration-200 ease-resorte hover:bg-white/10 active:scale-90 focus-visible:outline-2 focus-visible:outline-inti-400"
            >
              <X aria-hidden className="size-6" strokeWidth={2.25} />
            </Link>
          )}
        </div>
      </header>

      <main id="contenido" className={cn("mx-auto w-full max-w-6xl flex-1 px-5 pt-8 sm:px-8 sm:pt-14", pie ? "pb-36" : "pb-16")}>
        {children}
      </main>

      {pie && (
        <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-linea bg-fondo pb-[env(safe-area-inset-bottom)]">
          <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-5 py-4 sm:px-8">{pie}</div>
        </footer>
      )}
    </div>
  );
}

/** El titular de cada paso: grande, como la portada. Recibe el foco al cambiar de paso (`#paso-titulo`). */
export function TituloPaso({ titulo, subtitulo }: { titulo: string; subtitulo: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h1 id="paso-titulo" tabIndex={-1} className="animate-subir text-[clamp(2.5rem,7vw,4.5rem)] leading-[0.95] font-black tracking-[-0.045em] text-balance outline-none">
        {titulo}
      </h1>
      <p className="max-w-2xl animate-subir text-lg text-pretty text-tinta-suave [animation-delay:80ms]">{subtitulo}</p>
    </div>
  );
}

/** Al cambiar de paso, el foco va al titular nuevo (lectores de pantalla) y la página vuelve arriba. */
export function enfocarPaso() {
  window.scrollTo({ top: 0 });
  document.getElementById("paso-titulo")?.focus({ preventScroll: true });
}
