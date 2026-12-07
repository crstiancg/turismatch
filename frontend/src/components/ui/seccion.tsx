import type { ReactNode } from "react";

export function Seccion({ id, titulo, accion, children }: { id: string; titulo: string; accion?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-14">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 id={id} className="text-2xl font-semibold tracking-tight">
          {titulo}
        </h2>
        {accion}
      </div>
      {children}
    </section>
  );
}
