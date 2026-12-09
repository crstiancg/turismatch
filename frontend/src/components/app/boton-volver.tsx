"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { hayPaginaAnterior } from "@/lib/vuelta";
import { cn } from "@/lib/utils";

/**
 * Volver: si se llegó desde la app, regresa a la página anterior (como la flecha del navegador, conserva el
 * desplazamiento); si se entró por un enlace directo, va a `respaldo`. Es un enlace: funciona también sin JavaScript.
 */
export function BotonVolver({ respaldo, etiqueta, conTexto = false, className }: { respaldo: string; etiqueta: string; conTexto?: boolean; className?: string }) {
  const router = useRouter();
  return (
    <Link
      href={respaldo}
      aria-label={conTexto ? undefined : etiqueta}
      title={etiqueta}
      onClick={(e) => {
        if (!hayPaginaAnterior()) return;
        e.preventDefault();
        router.back();
      }}
      className={cn(
        "inline-flex items-center gap-2 rounded-full font-semibold text-tinta transition-[background-color,scale] duration-200 ease-resorte hover:bg-superficie active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lago-500",
        conTexto ? "min-h-11 pr-4 pl-3" : "size-11 justify-center",
        className,
      )}
    >
      <ArrowLeft aria-hidden className="size-5" strokeWidth={2.25} />
      {conTexto && etiqueta}
    </Link>
  );
}
