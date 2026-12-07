"use client";

import { useState } from "react";
import { useComun } from "@/components/app/contexto";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo } from "@/components/ui/campo";
import { Dialogo } from "@/components/ui/dialogo";

/** Confirmar una acción con un motivo opcional (rechazar, cancelar). */
export function DialogoMotivo({ abierto, alCerrar, titulo, texto, etiqueta, confirmar, cargando, alConfirmar }: { abierto: boolean; alCerrar: () => void; titulo: string; texto: string; etiqueta: string; confirmar: string; cargando: boolean; alConfirmar: (motivo?: string) => void }) {
  const comun = useComun();
  const [motivo, setMotivo] = useState("");
  return (
    <Dialogo abierto={abierto} alCerrar={alCerrar} titulo={titulo} textoCerrar={comun.cerrar}>
      <div className="flex flex-col gap-4">
        <p className="text-pretty text-tinta-suave">{texto}</p>
        <Campo id="motivo-dialogo" etiqueta={etiqueta}>
          <AreaTexto id="motivo-dialogo" maxLength={500} value={motivo} onChange={(e) => setMotivo(e.target.value)} className="min-h-20" />
        </Campo>
        <div className="flex justify-end gap-2">
          <Boton variante="secundario" onClick={alCerrar}>
            {comun.volver}
          </Boton>
          <Boton variante="peligro" cargando={cargando} onClick={() => alConfirmar(motivo.trim() || undefined)}>
            {confirmar}
          </Boton>
        </div>
      </div>
    </Dialogo>
  );
}
