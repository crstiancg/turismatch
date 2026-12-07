"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useComun } from "@/components/app/contexto";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo } from "@/components/ui/campo";
import { Dialogo } from "@/components/ui/dialogo";
import { ElegirEstrellas } from "@/components/ui/estrellas";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { interpolar } from "@/lib/formato";
import { useCrearResena } from "./use-resenas";

export function DialogoResena({ solicitudId, anfitrion, abierto, alCerrar, textos }: { solicitudId: string; anfitrion: string; abierto: boolean; alCerrar: () => void; textos: Diccionario["resenas"] }) {
  const comun = useComun();
  const crear = useCrearResena();
  const [estrellas, setEstrellas] = useState(0);
  const [texto, setTexto] = useState("");

  const enviar = () =>
    crear.mutate(
      { solicitudId, estrellas, texto: texto.trim() || undefined },
      {
        onSuccess: () => {
          toast.success(textos.gracias);
          alCerrar();
        },
        onError: (e) => toast.error(mensajeDeError(e, comun.errorGenerico)),
      },
    );

  return (
    <Dialogo abierto={abierto} alCerrar={alCerrar} titulo={interpolar(textos.dialogoTitulo, { nombre: anfitrion })} textoCerrar={comun.cerrar}>
      <div className="flex flex-col gap-5">
        <ElegirEstrellas valor={estrellas} alCambiar={setEstrellas} leyenda={textos.calificacion} etiquetaDe={(n) => interpolar(textos.estrellas, { n })} />
        <Campo id="resena-texto" etiqueta={textos.comentario} ayuda={textos.comentarioAyuda}>
          <AreaTexto id="resena-texto" maxLength={1000} value={texto} onChange={(e) => setTexto(e.target.value)} />
        </Campo>
        <div className="flex justify-end gap-2">
          <Boton variante="secundario" onClick={alCerrar}>
            {comun.cancelar}
          </Boton>
          <Boton disabled={estrellas === 0} cargando={crear.isPending} onClick={enviar}>
            {textos.publicar}
          </Boton>
        </div>
      </div>
    </Dialogo>
  );
}
