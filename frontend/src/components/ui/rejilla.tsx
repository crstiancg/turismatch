import type { ReactNode } from "react";
import { Esqueleto } from "./estados";

export function Rejilla({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}

export function RejillaCargando({ n = 6 }: { n?: number }) {
  return (
    <Rejilla>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="flex flex-col gap-3">
          <Esqueleto className="aspect-[4/3] rounded-3xl" />
          <Esqueleto className="h-4 w-1/3" />
          <Esqueleto className="h-5 w-2/3" />
        </div>
      ))}
    </Rejilla>
  );
}
