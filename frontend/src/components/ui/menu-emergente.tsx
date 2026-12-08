"use client";

import Link from "next/link";
import { useId, type ComponentProps, type ReactNode, type ToggleEvent } from "react";
import { cn } from "@/lib/utils";

const MARGEN = 8;

/**
 * Menú emergente con la Popover API nativa: se cierra solo al tocar fuera o con Esc, se dibuja por encima de todo
 * (también de un `<dialog>`) y el navegador anuncia si está abierto. Va justo después de su botón, así que con Tab
 * se entra a sus opciones. Al abrirse se ubica junto al botón; con `hoja` sube desde abajo, como en el celular.
 */
export function MenuEmergente({
  disparador,
  etiqueta,
  alineacion = "fin",
  hoja = false,
  className,
  children,
}: {
  /** El botón que lo abre: recibe la prop que lo conecta con el menú. */
  disparador: (props: { popoverTarget: string }) => ReactNode;
  etiqueta: string;
  /** "fin": bajo el botón, alineado a su borde derecho; "inicio": al izquierdo; "lado": a la derecha del botón. */
  alineacion?: "inicio" | "fin" | "lado";
  hoja?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const id = useId();

  // Antes de mostrarse: junto al botón (todavía no se puede medir el menú).
  const colocar = (e: ToggleEvent<HTMLDivElement>) => {
    if (e.newState !== "open" || hoja) return;
    const boton = document.querySelector<HTMLElement>(`[popovertarget="${CSS.escape(id)}"]`);
    if (!boton) return;
    const r = boton.getBoundingClientRect();
    const s = e.currentTarget.style;
    s.top = `${alineacion === "lado" ? r.top : r.bottom + 6}px`;
    if (alineacion === "fin") {
      s.right = `${window.innerWidth - r.right}px`;
      s.left = "auto";
    } else {
      s.left = `${alineacion === "lado" ? r.right + MARGEN : r.left}px`;
      s.right = "auto";
    }
  };

  // Ya visible: si se sale de la pantalla, se corre hacia adentro.
  const ajustar = (e: ToggleEvent<HTMLDivElement>) => {
    if (e.newState !== "open" || hoja) return;
    const menu = e.currentTarget;
    const m = menu.getBoundingClientRect();
    if (m.bottom > window.innerHeight - MARGEN) menu.style.top = `${Math.max(MARGEN, window.innerHeight - MARGEN - m.height)}px`;
    if (m.left < MARGEN) {
      menu.style.left = `${MARGEN}px`;
      menu.style.right = "auto";
    }
  };

  return (
    <>
      {disparador({ popoverTarget: id })}
      <div
        id={id}
        popover="auto"
        aria-label={etiqueta}
        onBeforeToggle={colocar}
        onToggle={ajustar}
        className={cn(
          "m-0 border border-linea bg-fondo p-1.5 text-tinta shadow-xl shadow-black/10 dark:shadow-black/50",
          hoja
            ? "inset-x-0 top-auto bottom-0 w-full max-w-none rounded-t-3xl px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop:bg-black/30"
            : "inset-auto min-w-56 rounded-2xl",
          // Entra con un fundido corto (y se va igual) gracias a @starting-style y transition-behavior: allow-discrete.
          "transition-[opacity,translate,display,overlay] transition-discrete duration-200 ease-salida starting:opacity-0 not-open:opacity-0",
          hoja ? "starting:translate-y-8 not-open:translate-y-8" : "starting:-translate-y-1 not-open:-translate-y-1",
          className,
        )}
      >
        {children}
      </div>
    </>
  );
}

const claseOpcion =
  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[0.95rem] transition-colors hover:bg-superficie focus-visible:bg-superficie focus-visible:outline-none";

function cerrarMenu(desde: HTMLElement) {
  desde.closest<HTMLElement>("[popover]")?.hidePopover();
}

/** Una opción que hace algo. Cierra el menú al elegirla. */
export function OpcionMenu({ peligro = false, className, onClick, ...props }: ComponentProps<"button"> & { peligro?: boolean }) {
  return (
    <button
      type="button"
      className={cn(claseOpcion, peligro && "text-error", className)}
      onClick={(e) => {
        cerrarMenu(e.currentTarget);
        onClick?.(e);
      }}
      {...props}
    />
  );
}

/** Una opción que lleva a otra página. */
export function EnlaceMenu({ className, onClick, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(claseOpcion, className)}
      onClick={(e) => {
        cerrarMenu(e.currentTarget);
        onClick?.(e);
      }}
      {...props}
    />
  );
}
