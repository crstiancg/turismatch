"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useComun, useIdioma, useRuta } from "@/components/app/contexto";
import { Boton, botonVariantes } from "@/components/ui/boton";
import { AreaTexto, Campo, Selector } from "@/components/ui/campo";
import { useCrearSolicitud } from "@/features/solicitudes/use-solicitudes";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { mensajeDeError } from "@/lib/api/errores";
import { interpolar, precio } from "@/lib/formato";
import { useSesion } from "@/lib/sesion/almacen";

type Textos = Diccionario["ofertas"]["detalle"];

/** Precio, cupos y la acción principal de la página: pedir unirse. */
export function PanelUnirse({ oferta, textos }: { oferta: Esquemas["OfertaDetalle"]; textos: Textos }) {
  const comun = useComun();
  const idioma = useIdioma();
  const ruta = useRuta();
  const camino = usePathname();
  const { estado, cuenta } = useSesion();
  const crear = useCrearSolicitud();
  const [personas, setPersonas] = useState(1);
  const [mensaje, setMensaje] = useState("");
  const [enviada, setEnviada] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const propia = cuenta?.id === oferta.anfitrion.id;
  const maximo = Math.min(10, oferta.cuposDisponibles);

  const enviar = () => {
    setError(null);
    crear.mutate(
      { ofertaId: oferta.id, personas, mensaje: mensaje.trim() || undefined },
      { onSuccess: () => setEnviada(true), onError: (e) => setError(mensajeDeError(e, comun.errorGenerico)) },
    );
  };

  let cuerpo: React.ReactNode;
  if (oferta.estado === "CANCELADA") {
    cuerpo = <p className="text-error">{oferta.motivoCancelacion ? interpolar(textos.canceladaPor, { motivo: oferta.motivoCancelacion }) : textos.cancelada}</p>;
  } else if (oferta.finalizada) {
    cuerpo = <p className="text-tinta-suave">{textos.finalizada}</p>;
  } else if (propia) {
    cuerpo = (
      <Link href={ruta(`/anfitrion/ofertas/${oferta.id}`)} className={botonVariantes({ ancho: "completo", tamano: "lg" })}>
        {textos.gestionar}
      </Link>
    );
  } else if (enviada) {
    cuerpo = (
      <div role="status" className="flex flex-col gap-3">
        <p className="font-medium text-exito">{textos.enviada}</p>
        <p className="text-sm text-tinta-suave">{textos.enviadaAyuda}</p>
        <Link href={ruta("/planes")} className={botonVariantes({ variante: "secundario", ancho: "completo" })}>
          {textos.verMisPlanes}
        </Link>
      </div>
    );
  } else if (oferta.cuposDisponibles === 0) {
    cuerpo = <p className="text-tinta-suave">{textos.agotada}</p>;
  } else if (estado !== "autenticado") {
    cuerpo = (
      <Link href={`${ruta("/ingresar")}?volver=${encodeURIComponent(camino)}`} className={botonVariantes({ ancho: "completo", tamano: "lg" })}>
        {textos.ingresaParaUnirte}
      </Link>
    );
  } else {
    cuerpo = (
      <div className="flex flex-col gap-4">
        <Campo id="personas" etiqueta={textos.personas}>
          <Selector id="personas" value={personas} onChange={(e) => setPersonas(Number(e.target.value))}>
            {Array.from({ length: maximo }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Selector>
        </Campo>
        <Campo id="mensaje" etiqueta={textos.mensaje} ayuda={textos.mensajeAyuda}>
          <AreaTexto id="mensaje" aria-describedby="mensaje-ayuda" maxLength={500} value={mensaje} onChange={(e) => setMensaje(e.target.value)} className="min-h-24" />
        </Campo>
        {error && (
          <p role="alert" className="text-sm text-error">
            {error}
          </p>
        )}
        <Boton tamano="lg" ancho="completo" cargando={crear.isPending} onClick={enviar}>
          {textos.quieroUnirme}
        </Boton>
        <p className="text-center text-xs text-tinta-suave">{textos.sinCobro}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 rounded-3xl border border-linea bg-fondo p-6">
      <div className="flex items-baseline justify-between gap-3">
        <p>
          <span className="text-2xl font-semibold">{oferta.precioPen === 0 ? textos.gratis : precio(oferta.precioPen, idioma)}</span>
          {oferta.precioPen > 0 && <span className="text-sm text-tinta-suave"> {textos.porPersona}</span>}
        </p>
        <p className="text-sm text-tinta-suave">{interpolar(textos.cuposDe, { libres: oferta.cuposDisponibles, total: oferta.cuposTotales })}</p>
      </div>
      {cuerpo}
    </div>
  );
}
