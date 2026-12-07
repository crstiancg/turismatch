"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Flag } from "lucide-react";
import { toast } from "sonner";
import { useComun, useRuta } from "@/components/app/contexto";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo } from "@/components/ui/campo";
import { Dialogo } from "@/components/ui/dialogo";
import type { Diccionario } from "@/i18n/diccionarios";
import { api, type Esquemas } from "@/lib/api/cliente";
import { confirmar, mensajeDeError } from "@/lib/api/errores";
import { useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";

type Tipo = Esquemas["CrearReporteRequest"]["tipo"];
type Motivo = Esquemas["CrearReporteRequest"]["motivo"];
const MOTIVOS: Motivo[] = ["SPAM", "FRAUDE", "ACOSO", "INAPROPIADO", "OTRO"];

function useReportar() {
  return useMutation({
    mutationFn: async (body: Esquemas["CrearReporteRequest"]) => confirmar(await api.POST("/api/reportes", { body })),
  });
}

/** "Reportar" discreto: abre un diálogo con el motivo. Sin sesión, invita a ingresar. */
export function BotonReportar({ tipo, objetivoId, textos, className, compacto = false }: { tipo: Tipo; objetivoId: string; textos: Diccionario["reportes"]; className?: string; compacto?: boolean }) {
  const comun = useComun();
  const ruta = useRuta();
  const camino = usePathname();
  const conSesion = useSesion((s) => s.estado === "autenticado");
  const [abierto, setAbierto] = useState(false);
  const [motivo, setMotivo] = useState<Motivo | null>(null);
  const [detalle, setDetalle] = useState("");
  const reportar = useReportar();

  const cerrar = () => {
    setAbierto(false);
    setMotivo(null);
    setDetalle("");
  };

  const enviar = () => {
    if (!motivo) return;
    reportar.mutate(
      { tipo, objetivoId, motivo, detalle: detalle.trim() || undefined },
      {
        onSuccess: () => {
          toast.success(textos.gracias);
          cerrar();
        },
        onError: (e) => toast.error(mensajeDeError(e, comun.errorGenerico)),
      },
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        aria-label={compacto ? textos.reportar : undefined}
        className={cn("inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm text-tinta-suave hover:text-error", className)}
      >
        <Flag aria-hidden className="size-4" />
        {!compacto && textos.reportar}
      </button>
      <Dialogo abierto={abierto} alCerrar={cerrar} titulo={textos.titulo[tipo]} textoCerrar={comun.cerrar}>
        {!conSesion ? (
          <div className="flex flex-col gap-4">
            <p className="text-tinta-suave">{textos.necesitasSesion}</p>
            <Link href={`${ruta("/ingresar")}?volver=${encodeURIComponent(camino)}`} className="font-medium text-lago-600">
              {comun.ingresar}
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            <fieldset>
              <legend className="mb-3 text-sm font-medium">{textos.motivo}</legend>
              <div className="flex flex-col gap-2">
                {MOTIVOS.map((m) => (
                  <label key={m} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-linea px-4 has-checked:border-lago-500 has-checked:bg-lago-50 dark:has-checked:bg-lago-500/15">
                    <input type="radio" name="motivo" value={m} checked={motivo === m} onChange={() => setMotivo(m)} className="accent-lago-500" />
                    {textos.motivos[m]}
                  </label>
                ))}
              </div>
            </fieldset>
            <Campo id="reporte-detalle" etiqueta={textos.detalle} ayuda={textos.detalleAyuda}>
              <AreaTexto id="reporte-detalle" maxLength={1000} value={detalle} onChange={(e) => setDetalle(e.target.value)} />
            </Campo>
            <div className="flex justify-end gap-2">
              <Boton variante="secundario" onClick={cerrar}>
                {comun.cancelar}
              </Boton>
              <Boton variante="peligro" disabled={!motivo} cargando={reportar.isPending} onClick={enviar}>
                {textos.enviar}
              </Boton>
            </div>
          </div>
        )}
      </Dialogo>
    </>
  );
}
