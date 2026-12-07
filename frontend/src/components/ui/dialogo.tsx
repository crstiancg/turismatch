"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

/** Diálogo modal nativo (`<dialog>`): foco atrapado, Esc para cerrar y fondo inerte sin librerías. */
export function Dialogo({ abierto, alCerrar, titulo, textoCerrar, children }: { abierto: boolean; alCerrar: () => void; titulo: string; textoCerrar: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  return (
    <dialog
      ref={ref}
      onClose={alCerrar}
      aria-labelledby="dialogo-titulo"
      className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-3xl border border-linea bg-fondo p-0 text-tinta backdrop:bg-black/40 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between gap-4 border-b border-linea px-6 py-4">
        <h2 id="dialogo-titulo" className="text-lg font-semibold">
          {titulo}
        </h2>
        <button type="button" onClick={alCerrar} aria-label={textoCerrar} className="rounded-full p-2 text-tinta-suave hover:bg-black/5 dark:hover:bg-white/10">
          <X aria-hidden className="size-5" />
        </button>
      </div>
      <div className="px-6 py-5">{abierto && children}</div>
    </dialog>
  );
}
