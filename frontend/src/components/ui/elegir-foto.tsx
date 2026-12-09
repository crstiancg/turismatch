"use client";

import { useEffect, useId, useMemo } from "react";
import { Icono } from "@/components/ui/iconos";
import { TIPOS_IMAGEN } from "@/lib/imagen";
import { cn } from "@/lib/utils";

/** Zona para elegir una foto, con vista previa. En el celular ofrece la cámara. */
export function ElegirFoto({ etiqueta, ayuda, archivo, alElegir, error, camara }: { etiqueta: string; ayuda?: string; archivo: File | null; alElegir: (f: File | null) => void; error?: string; camara?: "user" | "environment" }) {
  const id = useId();
  const vista = useMemo(() => (archivo ? URL.createObjectURL(archivo) : null), [archivo]);
  useEffect(() => () => {
    if (vista) URL.revokeObjectURL(vista);
  }, [vista]);

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className={cn(
          "relative flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border border-dashed text-center text-sm text-tinta-suave has-focus-visible:outline-2 has-focus-visible:outline-lago-500",
          error ? "border-error" : "border-linea hover:border-lago-500",
        )}
      >
        {vista ? (
          // eslint-disable-next-line @next/next/no-img-element -- vista previa local (blob:), no pasa por el optimizador
          <img src={vista} alt="" className="absolute inset-0 size-full object-cover" />
        ) : (
          <Icono nombre="nuevaFoto" aria-hidden className="size-8" strokeWidth={1.5} />
        )}
        <span className={cn("relative z-10 rounded-full px-3 py-1 font-medium", vista ? "bg-fondo/85 text-tinta backdrop-blur" : "text-tinta")}>{etiqueta}</span>
        <input
          id={id}
          type="file"
          accept={TIPOS_IMAGEN}
          capture={camara}
          className="sr-only"
          aria-invalid={error ? true : undefined}
          onChange={(e) => alElegir(e.target.files?.[0] ?? null)}
        />
      </label>
      {error ? <p className="text-sm text-error">{error}</p> : ayuda ? <p className="text-sm text-tinta-suave">{ayuda}</p> : null}
    </div>
  );
}
