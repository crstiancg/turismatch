"use client";

import { BellRing } from "lucide-react";
import type { Diccionario } from "@/i18n/diccionarios";
import { cn } from "@/lib/utils";
import { agruparAvisos, type Aviso } from "./avisos";
import { FilaAviso } from "./fila-aviso";

type Textos = Diccionario["avisos"];

/** Los avisos en dos grupos, "Nuevos" y "Anteriores", como en las redes sociales. Un grupo vacío no se muestra. */
export function AvisosAgrupados({ avisos, textos, compacta = false }: { avisos: Aviso[]; textos: Textos; compacta?: boolean }) {
  const { nuevos, anteriores } = agruparAvisos(avisos);
  return (
    <div className="flex flex-col gap-4">
      {[
        { titulo: textos.nuevos, lista: nuevos },
        { titulo: textos.anteriores, lista: anteriores },
      ]
        .filter((g) => g.lista.length > 0)
        .map((g) => (
          <section key={g.titulo} aria-label={g.titulo}>
            <h3 className={cn("mb-1 font-bold tracking-tight", compacta ? "px-3 text-[0.95rem]" : "px-4")}>{g.titulo}</h3>
            <ul className="flex flex-col">
              {g.lista.map((a) => (
                <li key={a.id}>
                  <FilaAviso aviso={a} textos={textos} compacta={compacta} />
                </li>
              ))}
            </ul>
          </section>
        ))}
    </div>
  );
}

/** Sin avisos: la campana como sticker amarillo y una invitación, no una caja vacía. */
export function SinAvisos({ textos, className }: { textos: Textos; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center gap-4 text-center", className)}>
      <span aria-hidden className="flex size-16 -rotate-6 items-center justify-center rounded-3xl bg-inti-500 text-chicha-950 shadow-[0_5px_0_rgb(22_9_38/0.2)]">
        <BellRing className="size-8" strokeWidth={2} />
      </span>
      <div>
        <p className="text-lg font-extrabold tracking-tight">{textos.vacio}</p>
        <p className="mx-auto mt-1 max-w-[17rem] text-sm text-pretty text-tinta-suave">{textos.vacioAyuda}</p>
      </div>
    </div>
  );
}
