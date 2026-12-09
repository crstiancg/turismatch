"use client";

import Link from "next/link";
import { toast } from "sonner";
import { useComun, useRuta } from "@/components/app/contexto";
import { Boton, botonVariantes } from "@/components/ui/boton";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";
import { useSeguir } from "./use-anfitriones";

export type TextosSeguir = Diccionario["anfitriones"]["seguir"];

/**
 * «Seguir» (lleno, la acción principal) o «Siguiendo» (suave; al pulsarlo deja de seguir). Sin sesión lleva a ingresar.
 * El cambio se ve al instante; si falla, vuelve como estaba y avisa.
 */
export function BotonSeguir({
  anfitrionId,
  nombre,
  sigues,
  tamano = "md",
  className,
  textos,
}: {
  anfitrionId: string;
  nombre: string;
  sigues: boolean;
  tamano?: "sm" | "md";
  className?: string;
  textos: TextosSeguir;
}) {
  const ruta = useRuta();
  const comun = useComun();
  const conSesion = useSesion((s) => s.estado === "autenticado");
  const seguir = useSeguir(anfitrionId);

  if (!conSesion) {
    return (
      <Link href={ruta("/ingresar")} className={cn(botonVariantes({ tamano }), className)}>
        {textos.seguir}
      </Link>
    );
  }
  return (
    <Boton
      tamano={tamano}
      variante={sigues ? "suave" : "primario"}
      aria-label={`${sigues ? textos.siguiendo : textos.seguir}: ${nombre}`}
      title={sigues ? textos.dejarDeSeguir : undefined}
      onClick={() =>
        seguir.mutate(!sigues, { onError: (e) => toast.error(mensajeDeError(e, comun.errorGenerico)) })
      }
      className={className}
    >
      {sigues ? textos.siguiendo : textos.seguir}
    </Boton>
  );
}
