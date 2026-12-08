import type { ReactNode } from "react";

export function TituloPagina({ titulo, subtitulo, accion }: { titulo: string; subtitulo?: string; accion?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-[-0.03em] text-balance font-stretch-[110%] sm:text-[2.6rem] sm:leading-[1.05]">{titulo}</h1>
        {subtitulo && <p className="mt-2 max-w-2xl text-pretty text-tinta-suave">{subtitulo}</p>}
      </div>
      {accion}
    </header>
  );
}
