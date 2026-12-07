import type { ReactNode } from "react";

/** Pantallas de acceso: una columna centrada, sin distracciones. */
export function MarcoAcceso({ titulo, subtitulo, children }: { titulo: string; subtitulo?: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 pt-10 pb-28 lg:pb-16">
      <h1 className="text-3xl font-semibold tracking-tight text-balance">{titulo}</h1>
      {subtitulo && <p className="mt-2 text-pretty text-tinta-suave">{subtitulo}</p>}
      <div className="mt-8">{children}</div>
    </main>
  );
}
