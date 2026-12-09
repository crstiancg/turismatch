"use client";

import Image from "next/image";
import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { MenuEmergente } from "@/components/ui/menu-emergente";
import { useMedia } from "@/lib/use-media";
import { cn } from "@/lib/utils";

export type OpcionDesplegable = {
  valor: string;
  etiqueta: string;
  /** Segunda línea, más suave (p. ej. "Puno · Puno"). */
  detalle?: string;
  /** Miniatura a la izquierda (foto del lugar). */
  imagen?: string | null;
  /** Las opciones con el mismo grupo van juntas bajo ese título, en el orden en que llegan. */
  grupo?: string;
  /** Algo propio antes del texto cuando no hay imagen (un punto de color, un ícono). */
  marca?: ReactNode;
};

type Props = {
  id: string;
  valor: string;
  opciones: readonly OpcionDesplegable[];
  alCambiar: (valor: string) => void;
  /** Lo que dice el botón cuando no hay nada elegido. */
  placeholder: string;
  /** Nombre del panel (lectores de pantalla). */
  etiqueta: string;
  /** Con un texto, arriba del panel aparece un buscador con ese placeholder. */
  buscar?: string;
  sinResultados?: string;
  disabled?: boolean;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  /** Ancho del panel en escritorio (en el celular es una hoja a todo el ancho). */
  anchoPanel?: string;
  /** Clases extra para el botón (p. ej. uno más alto en los pasos grandes). */
  className?: string;
};

/** Sin tildes ni mayúsculas: "Ancash" encuentra "Áncash". */
const normalizar = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const claseControl =
  "flex w-full items-center gap-3 rounded-xl border border-transparent bg-superficie px-3.5 text-left text-base text-tinta transition-colors hover:bg-chicha-100 focus-visible:border-lago-500 focus-visible:outline-2 focus-visible:outline-lago-500/30 aria-invalid:border-error disabled:pointer-events-none disabled:opacity-60 dark:hover:bg-white/10";

function Miniatura({ src, className }: { src: string; className?: string }) {
  return (
    <span className={cn("relative shrink-0 overflow-hidden rounded-lg bg-linea", className)}>
      <Image src={src} alt="" fill sizes="48px" className="object-cover" />
    </span>
  );
}

/**
 * Un desplegable propio en vez del `<select>` del navegador: el botón muestra lo elegido (con su foto, si tiene) y
 * abre un panel con las opciones, agrupadas y con buscador si hace falta. En el celular el panel sube desde abajo.
 * Con el teclado: Tab llega al botón, Enter lo abre y las flechas recorren las opciones.
 */
export function Desplegable({ id, valor, opciones, alCambiar, placeholder, etiqueta, buscar, sinResultados, disabled, anchoPanel = "w-[26rem]", className, ...aria }: Props) {
  const celular = !useMedia("(min-width: 640px)");
  const [texto, setTexto] = useState("");
  const buscador = useRef<HTMLInputElement>(null);
  const lista = useRef<HTMLDivElement>(null);
  const elegida = opciones.find((o) => o.valor === valor);

  const grupos = useMemo(() => {
    const q = normalizar(texto.trim());
    const visibles = q ? opciones.filter((o) => normalizar(`${o.etiqueta} ${o.detalle ?? ""} ${o.grupo ?? ""}`).includes(q)) : opciones;
    const porGrupo = new Map<string, OpcionDesplegable[]>();
    for (const o of visibles) porGrupo.set(o.grupo ?? "", [...(porGrupo.get(o.grupo ?? "") ?? []), o]);
    return [...porGrupo];
  }, [opciones, texto]);

  const elegir = (o: OpcionDesplegable, boton: HTMLElement) => {
    alCambiar(o.valor);
    setTexto("");
    boton.closest<HTMLElement>("[popover]")?.hidePopover();
  };

  // Flechas arriba/abajo entre las opciones (y del buscador a la primera).
  const recorrer = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const botones = [...(lista.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
    if (botones.length === 0) return;
    e.preventDefault();
    const actual = botones.indexOf(document.activeElement as HTMLButtonElement);
    const siguiente = e.key === "ArrowDown" ? Math.min(actual + 1, botones.length - 1) : actual <= 0 ? -1 : actual - 1;
    if (siguiente === -1) buscador.current?.focus();
    else botones[siguiente].focus();
  };

  return (
    <MenuEmergente
      etiqueta={etiqueta}
      alineacion="inicio"
      hoja={celular}
      className={cn("max-h-[min(32rem,80dvh)] flex-col open:flex", !celular && cn("p-0", anchoPanel))}
      disparador={(props) => (
        <button
          type="button"
          id={id}
          disabled={disabled}
          {...aria}
          {...props}
          // En escritorio el buscador recibe el foco al abrir; en el celular no, para que el teclado no tape la lista.
          onClick={() => !celular && requestAnimationFrame(() => (buscador.current ?? lista.current?.querySelector("button"))?.focus())}
          className={cn(claseControl, elegida?.imagen ? "min-h-16 py-2 pl-2" : "min-h-11 py-2.5", className)}
        >
          {elegida?.imagen ? <Miniatura src={elegida.imagen} className="size-12" /> : elegida?.marca}
          <span className="min-w-0 flex-1">
            <span className={cn("block truncate", !elegida && "text-tinta-suave")}>{elegida?.etiqueta ?? placeholder}</span>
            {elegida?.detalle && <span className="block truncate text-sm text-tinta-suave">{elegida.detalle}</span>}
          </span>
          <ChevronDown aria-hidden className="size-5 shrink-0 text-tinta-suave" />
        </button>
      )}
    >
      {celular && <span aria-hidden className="mx-auto mb-2 block h-1 w-10 shrink-0 rounded-full bg-linea" />}
      {buscar && (
        <div className={cn("relative shrink-0", celular ? "mb-2" : "border-b border-linea p-2")}>
          <Search aria-hidden className={cn("pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-tinta-suave", celular ? "left-3.5" : "left-5.5")} />
          <input
            ref={buscador}
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => {
              // Enter elige el primer resultado (y no envía el formulario donde está el desplegable).
              if (e.key === "Enter") {
                e.preventDefault();
                lista.current?.querySelector("button")?.click();
              } else recorrer(e);
            }}
            placeholder={buscar}
            aria-label={buscar}
            className="min-h-11 w-full rounded-xl bg-superficie pr-3 pl-10 text-base text-tinta placeholder:text-tinta-suave/80 focus:outline-2 focus:outline-lago-500/40"
          />
        </div>
      )}
      <div ref={lista} onKeyDown={recorrer} className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain", !celular && "p-1.5")}>
        {grupos.length === 0 && <p className="px-3 py-6 text-center text-sm text-tinta-suave">{sinResultados}</p>}
        {grupos.map(([grupo, items]) => (
          <div key={grupo} role="group" aria-label={grupo || undefined}>
            {grupo && <p className="sticky top-0 z-10 bg-fondo px-3 pt-3 pb-1 text-xs font-semibold text-tinta-suave">{grupo}</p>}
            {items.map((o) => {
              const activa = o.valor === valor;
              return (
                <button
                  key={o.valor}
                  type="button"
                  aria-pressed={activa}
                  onClick={(e) => elegir(o, e.currentTarget)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-superficie focus-visible:bg-superficie focus-visible:outline-none",
                    activa && "bg-violeta-500/10 dark:bg-inti-400/10",
                  )}
                >
                  {o.imagen ? <Miniatura src={o.imagen} className="size-12" /> : o.marca}
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate", activa && "font-semibold")}>{o.etiqueta}</span>
                    {o.detalle && <span className="block truncate text-sm text-tinta-suave">{o.detalle}</span>}
                  </span>
                  {activa && <Check aria-hidden className="mr-1 size-4 shrink-0 text-violeta-500 dark:text-inti-400" strokeWidth={2.5} />}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </MenuEmergente>
  );
}
