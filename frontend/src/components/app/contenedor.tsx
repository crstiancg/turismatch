import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Ancho y márgenes de página. Abajo deja sitio para las pestañas del celular. */
export function Contenedor({ children, className }: { children: ReactNode; className?: string }) {
  return <main className={cn("mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 sm:pt-10 lg:pb-16", className)}>{children}</main>;
}
