import type { ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Boton } from "./boton";

export function Cargando({ texto, className }: { texto: string; className?: string }) {
  return (
    <div role="status" className={cn("flex items-center justify-center gap-2 py-16 text-tinta-suave", className)}>
      <LoaderCircle aria-hidden className="size-5 animate-spin" />
      <span>{texto}</span>
    </div>
  );
}

export function Esqueleto({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-2xl bg-black/5 motion-reduce:animate-none dark:bg-white/10", className)} />;
}

export function Vacio({ titulo, texto, accion }: { titulo: string; texto?: string; accion?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-linea px-6 py-14 text-center">
      <p className="text-lg font-medium text-tinta">{titulo}</p>
      {texto && <p className="max-w-md text-pretty text-tinta-suave">{texto}</p>}
      {accion}
    </div>
  );
}

export function ErrorCarga({ mensaje, reintentar, textoReintentar }: { mensaje: string; reintentar?: () => void; textoReintentar: string }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-3xl border border-error/30 px-6 py-10 text-center">
      <p className="text-tinta">{mensaje}</p>
      {reintentar && (
        <Boton variante="secundario" onClick={reintentar}>
          {textoReintentar}
        </Boton>
      )}
    </div>
  );
}
