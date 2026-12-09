"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { Check, Hourglass, ShieldCheck, X } from "lucide-react";
import { useIdioma, useRuta } from "@/components/app/contexto";
import { MarcoPasos, TituloPaso, enfocarPaso } from "@/components/app/marco-pasos";
import { Boton, botonVariantes } from "@/components/ui/boton";
import type { Diccionario } from "@/i18n/diccionarios";
import { renovarSesion, type Esquemas } from "@/lib/api/cliente";
import { fecha, interpolar } from "@/lib/formato";
import { tieneRol, useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";

type Textos = Diccionario["anfitriones"]["solicitud"];

/** Dónde está su solicitud: en revisión (con lo que sigue), aprobada o rechazada (con el motivo y para reenviarla). */
export function EstadoSolicitud({
  solicitud: s,
  recienEnviada,
  alReintentar,
  textos,
}: {
  solicitud: Esquemas["MiSolicitud"];
  recienEnviada: boolean;
  alReintentar: () => void;
  textos: Textos;
}) {
  const idioma = useIdioma();
  const ruta = useRuta();
  const t = textos.estado;
  const aprobadaSinRol = useSesion((e) => s.estado === "APROBADA" && !tieneRol(e.cuenta, "ANFITRION"));

  // Recién aprobada: la sesión aún tiene los roles viejos; se renueva para entrar al panel de anfitrión.
  useEffect(() => {
    if (aprobadaSinRol) void renovarSesion();
  }, [aprobadaSinRol]);
  // Recién enviada, el foco pasa al titular para que se anuncie el cambio de pantalla.
  useEffect(() => {
    if (recienEnviada) enfocarPaso();
  }, [recienEnviada]);

  const alInicio = (
    <Link href={ruta("/inicio")} className={botonVariantes({ variante: "suave", tamano: "xl" })}>
      {t.volverAlInicio}
    </Link>
  );

  return (
    <MarcoPasos total={0} textoPaso={textos.paso} salida={{ href: ruta("/anfitrion"), etiqueta: textos.salir }}>
      <section aria-labelledby="paso-titulo" className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-16">
        {s.estado === "PENDIENTE" && (
          <>
            <Encabezado sticker={<Hourglass className="size-10" strokeWidth={2.5} />} tono="bg-inti-500 text-chicha-950" titulo={recienEnviada ? t.enviada : t.pendiente} subtitulo={interpolar(t.pendienteAyuda, { fecha: fecha(s.enviadaEn, idioma) })}>
              {alInicio}
            </Encabezado>
            <QueSigue pasos={t.queSigue} />
          </>
        )}
        {s.estado === "APROBADA" && (
          <Encabezado sticker={<ShieldCheck className="size-10" strokeWidth={2.5} />} tono="bg-musgo-400 text-chicha-950" titulo={t.aprobada} subtitulo={t.aprobadaAyuda}>
            <Link href={ruta("/anfitrion")} className={botonVariantes({ variante: "marca", tamano: "xl" })}>
              {t.irAlPanel}
            </Link>
          </Encabezado>
        )}
        {s.estado === "RECHAZADA" && (
          <Encabezado sticker={<X className="size-10" strokeWidth={3} />} tono="bg-acento-500 text-white" titulo={t.rechazada} subtitulo={t.rechazadaAyuda}>
            {s.observacion && <p className="w-full max-w-xl rounded-3xl bg-superficie p-5 text-lg text-pretty">{interpolar(t.observacion, { observacion: s.observacion })}</p>}
            <div className="flex flex-wrap gap-3">
              <Boton variante="marca" tamano="xl" onClick={alReintentar}>
                {t.volverAEnviar}
              </Boton>
              {alInicio}
            </div>
          </Encabezado>
        )}
      </section>
    </MarcoPasos>
  );
}

function Encabezado({ sticker, tono, titulo, subtitulo, children }: { sticker: ReactNode; tono: string; titulo: string; subtitulo: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-8">
      <span aria-hidden className={cn("grid size-24 -rotate-6 animate-pop place-items-center rounded-[1.75rem] shadow-[0_6px_0_rgb(0_0_0/0.25)]", tono)}>
        {sticker}
      </span>
      <TituloPaso titulo={titulo} subtitulo={subtitulo} />
      <div className="flex animate-subir flex-col items-start gap-5 [animation-delay:160ms]">{children}</div>
    </div>
  );
}

/** La línea de lo que sigue: el primer paso hecho, el segundo en curso y el resto por venir. */
function QueSigue({ pasos }: { pasos: string[] }) {
  return (
    <ol className="flex animate-subir flex-col [animation-delay:220ms] lg:mt-36">
      {pasos.map((p, i) => (
        <li key={p} className="relative flex gap-4 pb-7 last:pb-0">
          {i < pasos.length - 1 && <span aria-hidden className={cn("absolute top-10 bottom-1 left-[1.1875rem] w-0.5 rounded-full", i === 0 ? "bg-inti-500" : "bg-white/10")} />}
          <span
            aria-hidden
            className={cn(
              "relative grid size-10 shrink-0 place-items-center rounded-full text-sm font-black",
              i === 0 && "bg-inti-500 text-chicha-950",
              i === 1 && "bg-white text-chicha-950 ring-4 ring-white/20",
              i > 1 && "bg-superficie text-tinta-suave",
            )}
          >
            {i === 0 ? <Check className="size-5" strokeWidth={3} /> : i + 1}
          </span>
          <span className={cn("pt-2 text-lg font-bold text-pretty", i > 1 && "text-tinta-suave")}>{p}</span>
        </li>
      ))}
    </ol>
  );
}
