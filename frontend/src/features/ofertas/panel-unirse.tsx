"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Check, Clock, Minus, Plus } from "lucide-react";
import { useComun, useIdioma, useRuta } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import { Boton, botonVariantes } from "@/components/ui/boton";
import { AreaTexto } from "@/components/ui/campo";
import { FilaDesplazable } from "@/components/ui/fila-desplazable";
import { useCrearSolicitud, useGrupoSalida } from "@/features/solicitudes/use-solicitudes";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { mensajeDeError } from "@/lib/api/errores";
import { fechaHora, interpolar, precio } from "@/lib/formato";
import { CHAT_ACTIVO } from "@/lib/funciones";
import { useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";
import { QuienesVan } from "./quienes-van";

type Textos = Diccionario["ofertas"]["detalle"];
type Oferta = Esquemas["OfertaDetalle"];

const nombreDePila = (nombre: string) => nombre.split(/\s+/)[0];

/**
 * La columna de la decisión: cuándo y cuánto, quiénes van (cada cupo con su cara) y pedir el lugar con un mensaje
 * para quien la arma. Si ya lo pidió, en vez del formulario ve cómo va su pedido.
 */
export function PanelUnirse({ oferta, textos }: { oferta: Oferta; textos: Textos }) {
  const idioma = useIdioma();
  const cuenta = useSesion((s) => s.cuenta);
  const grupo = useGrupoSalida(oferta.id);
  const t = textos.unirse;

  return (
    <div id="unirse" className="flex scroll-mt-24 flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        {/* La fecha como el sticker amarillo del feed y de la portada. */}
        <span className="inline-flex -rotate-2 rounded-xl bg-inti-500 px-3 py-1.5 text-sm font-extrabold text-chicha-950 shadow-[0_4px_0_rgb(22_9_38/0.25)]">
          {fechaHora(oferta.inicio, oferta.lugar.zonaHoraria, idioma)}
        </span>
        <p>
          <span className="text-2xl font-extrabold tracking-tight">{oferta.precioPen === 0 ? textos.gratis : precio(oferta.precioPen, idioma)}</span>
          {oferta.precioPen > 0 && <span className="text-sm text-tinta-suave"> {textos.porPersona}</span>}
        </p>
      </div>

      {grupo.data ? (
        <QuienesVan van={grupo.data.van} cuposTotales={oferta.cuposTotales} cuposDisponibles={oferta.cuposDisponibles} yoId={cuenta?.id} textos={t} />
      ) : (
        <AsientosCargando cupos={Math.min(oferta.cuposTotales, 6)} />
      )}

      <div className="border-t border-linea pt-7">
        <Accion oferta={oferta} mia={grupo.data?.mia} cargando={grupo.isPending} propia={cuenta?.id === oferta.anfitrion.id} textos={textos} />
      </div>
    </div>
  );
}

function AsientosCargando({ cupos }: { cupos: number }) {
  return (
    <div aria-hidden className="flex flex-col gap-4">
      <div className="h-6 w-28 animate-pulse rounded-full bg-superficie" />
      <div className="flex gap-2.5">
        {Array.from({ length: cupos }, (_, i) => (
          <span key={i} className="size-9 animate-pulse rounded-full bg-superficie sm:size-10" />
        ))}
      </div>
    </div>
  );
}

/** Lo que puede hacer quien mira, según la salida y su propio pedido. */
function Accion({
  oferta,
  mia,
  cargando,
  propia,
  textos,
}: {
  oferta: Oferta;
  mia?: Esquemas["MiSolicitudEnSalida"];
  cargando: boolean;
  propia: boolean;
  textos: Textos;
}) {
  const ruta = useRuta();
  const t = textos.unirse;
  const anfitrion = nombreDePila(oferta.anfitrion.nombre);

  if (oferta.estado === "CANCELADA") {
    return <p className="text-error">{oferta.motivoCancelacion ? interpolar(textos.canceladaPor, { motivo: oferta.motivoCancelacion }) : textos.cancelada}</p>;
  }
  if (propia) {
    return (
      <Link href={ruta(`/anfitrion/ofertas/${oferta.id}`)} className={botonVariantes({ ancho: "completo", tamano: "lg" })}>
        {textos.gestionar}
      </Link>
    );
  }
  if (cargando) return <div aria-hidden className="h-40 animate-pulse rounded-3xl bg-superficie" />;
  if (mia?.estado === "COMPLETADA") return <p className="text-tinta-suave">{t.fuiste}</p>;
  if (mia?.estado === "ACEPTADA") {
    return (
      <Estado icono={<Check aria-hidden className="size-6" strokeWidth={3} />} tono="bg-musgo-400" titulo={t.vasTitulo} texto={interpolar(t.vasTexto, { nombre: anfitrion })}>
        <div className="flex flex-wrap gap-2">
          {CHAT_ACTIVO && (
            <Link href={ruta("/mensajes")} className={botonVariantes({ tamano: "md" })}>
              {t.irMensajes}
            </Link>
          )}
          <Link href={ruta("/planes")} className={botonVariantes({ variante: "suave", tamano: "md" })}>
            {textos.verMisPlanes}
          </Link>
        </div>
      </Estado>
    );
  }
  if (mia?.estado === "PENDIENTE") {
    return (
      <Estado icono={<Clock aria-hidden className="size-6" strokeWidth={2.5} />} tono="bg-inti-500" titulo={t.pendienteTitulo} texto={interpolar(t.pendienteTexto, { nombre: anfitrion })}>
        <Link href={ruta("/planes")} className={botonVariantes({ variante: "suave", tamano: "md" })}>
          {textos.verMisPlanes}
        </Link>
      </Estado>
    );
  }
  if (oferta.finalizada) return <p className="text-tinta-suave">{textos.finalizada}</p>;
  if (oferta.cuposDisponibles === 0) return <p className="text-tinta-suave">{textos.agotada}</p>;
  return <FormularioUnirse oferta={oferta} textos={textos} />;
}

function Estado({ icono, tono, titulo, texto, children }: { icono: ReactNode; tono: string; titulo: string; texto: string; children: ReactNode }) {
  return (
    <div role="status" className="flex gap-4">
      <span className={cn("flex size-12 shrink-0 -rotate-3 items-center justify-center rounded-2xl text-chicha-950", tono)}>{icono}</span>
      <div className="flex flex-col items-start gap-3">
        <div>
          <p className="text-xl font-extrabold tracking-tight">{titulo}</p>
          <p className="mt-1 text-pretty text-tinta-suave">{texto}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

function FormularioUnirse({ oferta, textos }: { oferta: Oferta; textos: Textos }) {
  const comun = useComun();
  const idioma = useIdioma();
  const crear = useCrearSolicitud();
  const [personas, setPersonas] = useState(1);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState<string | null>(null);
  const t = textos.unirse;
  const anfitrion = nombreDePila(oferta.anfitrion.nombre);
  const maximo = Math.min(10, oferta.cuposDisponibles);

  const sumarIdea = (idea: string) => setMensaje((m) => (m.trim() ? `${m.trim()} ${idea}` : idea).slice(0, 500));
  const enviar = () => {
    setError(null);
    // Al crearse, el grupo se refresca y este formulario cambia por "Pediste unirte".
    crear.mutate(
      { ofertaId: oferta.id, personas, mensaje: mensaje.trim() || undefined },
      { onError: (e) => setError(mensajeDeError(e, comun.errorGenerico)) },
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p id="cuantos" className="font-semibold">
            {t.cuantos}
          </p>
          <p className="text-sm text-tinta-suave" aria-live="polite">
            {personas === 1 ? t.soloYo : interpolar(t.tuYMas, { n: personas - 1 })}
          </p>
        </div>
        <div role="group" aria-labelledby="cuantos" className="flex items-center gap-1">
          <BotonContador etiqueta={t.menos} onClick={() => setPersonas((n) => n - 1)} disabled={personas <= 1}>
            <Minus aria-hidden className="size-4" />
          </BotonContador>
          <output aria-live="polite" className="w-9 text-center text-lg font-bold tabular-nums">
            {personas}
          </output>
          <BotonContador etiqueta={t.mas} onClick={() => setPersonas((n) => n + 1)} disabled={personas >= maximo}>
            <Plus aria-hidden className="size-4" />
          </BotonContador>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <label htmlFor="mensaje" className="flex items-center gap-2.5 font-semibold">
          <Avatar nombre={oferta.anfitrion.nombre} fotoUrl={oferta.anfitrion.fotoUrl} tamano="sm" />
          {interpolar(t.escribele, { nombre: anfitrion })}
        </label>
        {/* Ideas en una sola fila que se desliza: ayudan a romper el hielo sin alargar el panel. */}
        <FilaDesplazable etiqueta={t.ideas} textos={{ anterior: comun.verAnteriores, siguiente: comun.verMas }} className="gap-2" posicionFlechas="top-1/2 -translate-y-1/2">
          {t.sugerencias.map((idea) => (
            <li key={idea} className="shrink-0">
              <button
                type="button"
                onClick={() => sumarIdea(idea)}
                disabled={mensaje.includes(idea)}
                className="min-h-9 rounded-full bg-chicha-100 px-3.5 text-sm font-medium whitespace-nowrap text-chicha-900 transition-[background-color,scale,opacity] duration-200 ease-resorte hover:bg-chicha-200 active:scale-95 disabled:opacity-40 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
              >
                {idea}
              </button>
            </li>
          ))}
        </FilaDesplazable>
        <AreaTexto
          id="mensaje"
          aria-describedby="mensaje-ayuda"
          maxLength={500}
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          placeholder={interpolar(t.mensajePista, { nombre: anfitrion })}
          className="min-h-20"
        />
        <p id="mensaje-ayuda" className="text-sm text-tinta-suave">
          {t.mensajeAyuda}
        </p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
      <div className="flex flex-col gap-3">
        <Boton tamano="xl" ancho="completo" cargando={crear.isPending} onClick={enviar}>
          {t.quieroIr}
        </Boton>
        {oferta.precioPen > 0 && personas > 1 && (
          <p className="text-center text-sm font-medium">{interpolar(t.total, { monto: precio(oferta.precioPen * personas, idioma) })}</p>
        )}
        <p className="text-center text-xs text-pretty text-tinta-suave">{textos.sinCobro}</p>
      </div>
    </div>
  );
}

function BotonContador({ etiqueta, children, ...props }: { etiqueta: string; children: ReactNode; onClick: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      className="flex size-11 items-center justify-center rounded-full text-tinta ring-1 ring-linea ring-inset transition-[background-color,scale,opacity] duration-200 ease-resorte hover:bg-superficie active:scale-90 disabled:opacity-35"
      {...props}
    >
      {children}
    </button>
  );
}
