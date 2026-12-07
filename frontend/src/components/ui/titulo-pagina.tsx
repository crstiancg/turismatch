import type { ReactNode } from "react";

export function TituloPagina({ titulo, subtitulo, accion }: { titulo: string; subtitulo?: string; accion?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{titulo}</h1>
        {subtitulo && <p className="mt-2 max-w-2xl text-pretty text-tinta-suave">{subtitulo}</p>}
      </div>
      {accion}
    </header>
  );
}
