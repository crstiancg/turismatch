"use client";

import Link from "next/link";
import { Languages, MapPinned, Star } from "lucide-react";
import type { ReactNode } from "react";
import { useComun, useRuta } from "@/components/app/contexto";
import { useNombresIdiomas } from "@/components/app/elegir-idiomas";
import { Avatar } from "@/components/ui/avatar";
import { CarruselFotos } from "@/components/ui/carrusel-fotos";
import { Cargando, ErrorCarga, Vacio } from "@/components/ui/estados";
import { Estrellas } from "@/components/ui/estrellas";
import { Icono } from "@/components/ui/iconos";
import { InsigniaVerificado } from "@/features/anfitriones/insignia-verificado";
import { ChipsCategorias } from "@/features/categorias/chips-categorias";
import { BotonReportar } from "@/features/moderacion/boton-reportar";
import { useResumenResenas } from "@/features/resenas/use-resenas";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { ErrorApi, mensajeDeError } from "@/lib/api/errores";
import { duracion, interpolar } from "@/lib/formato";
import { useSesion } from "@/lib/sesion/almacen";
import { useParametro } from "@/lib/use-parametro";
import { PanelUnirse } from "./panel-unirse";
import { useOferta } from "./use-ofertas";
import { VistaPreviaSalida } from "./vista-previa-salida";
import { enCelular } from "@/lib/tamano-foto";

type Textos = Diccionario["ofertas"];

function Dato({
  icono,
  titulo,
  children,
}: {
  icono: ReactNode;
  titulo: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <span aria-hidden className="mt-0.5 text-tinta-suave">
        {icono}
      </span>
      <div>
        <dt className="text-sm text-tinta-suave">{titulo}</dt>
        <dd className="font-medium">{children}</dd>
      </div>
    </div>
  );
}

function Anfitrion({
  persona,
  textos,
}: {
  persona: Esquemas["PersonaResumen"];
  textos: Textos["detalle"];
}) {
  const ruta = useRuta();
  const resumen = useResumenResenas(persona.id);
  return (
    <Link
      href={ruta(`/anfitriones/${persona.id}`)}
      className="group flex items-center gap-4 border-y border-linea py-5"
    >
      <Avatar nombre={persona.nombre} fotoUrl={persona.fotoUrl} tamano="md" />
      <div>
        <p className="text-sm text-tinta-suave">{textos.conAnfitrion}</p>
        <p className="font-semibold">{persona.nombre}</p>
        {resumen.data && (
          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-tinta-suave">
            {resumen.data.total > 0 ? (
              <>
                <Estrellas
                  valor={resumen.data.promedio}
                  etiqueta={interpolar(textos.promedio, {
                    n: resumen.data.promedio,
                  })}
                />
                {interpolar(textos.resenas, { n: resumen.data.total })}
              </>
            ) : (
              textos.nuevo
            )}
          </p>
        )}
      </div>
    </Link>
  );
}

/** Como en una publicación: primero quién la ofrece, dónde y qué opinan de esa persona. */
function CabeceraPublicacion({
  oferta,
  textos,
}: {
  oferta: Esquemas["OfertaDetalle"];
  textos: Textos["detalle"];
}) {
  const ruta = useRuta();
  const resumen = useResumenResenas(oferta.anfitrion.id);
  return (
    <header className="mb-4 flex items-center gap-3">
      <Link
        href={ruta(`/anfitriones/${oferta.anfitrion.id}`)}
        className="shrink-0 rounded-full"
      >
        <Avatar
          nombre={oferta.anfitrion.nombre}
          fotoUrl={oferta.anfitrion.fotoUrl}
          tamano="md"
        />
      </Link>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2">
          <Link
            href={ruta(`/anfitriones/${oferta.anfitrion.id}`)}
            className="font-semibold hover:underline"
          >
            {oferta.anfitrion.nombre}
          </Link>
          <InsigniaVerificado texto={textos.verificado} />
        </p>
        <Link
          href={ruta(`/lugares/${oferta.lugar.slug}`)}
          className="flex items-center gap-1 text-sm text-tinta-suave hover:text-tinta"
        >
          <Icono nombre="lugares" aria-hidden className="size-3.5" />
          {oferta.lugar.nombre}, {oferta.lugar.ciudad}
        </Link>
      </div>
      {resumen.data && resumen.data.total > 0 && (
        <span className="flex shrink-0 items-center gap-1 text-sm font-medium">
          <Star
            aria-hidden
            className="size-4 fill-tinta text-tinta"
          />
          {resumen.data.promedio.toFixed(1)}
          <span className="font-normal text-tinta-suave">
            ({resumen.data.total})
          </span>
        </span>
      )}
    </header>
  );
}

export function DetalleOferta({
  textos,
  textosReportes,
}: {
  textos: Textos;
  textosReportes: Diccionario["reportes"];
}) {
  const id = useParametro("id");
  const comun = useComun();
  const ruta = useRuta();
  const nombresIdiomas = useNombresIdiomas();
  const oferta = useOferta(id);
  const anonimo = useSesion((s) => s.estado === "anonimo");

  if (oferta.isPending) return <Cargando texto={comun.cargando} />;
  if (oferta.isError) {
    if (
      oferta.error instanceof ErrorApi &&
      (oferta.error.status === 404 || oferta.error.status === 400)
    ) {
      return (
        <Vacio
          titulo={textos.detalle.noEncontrada}
          accion={
            <Link href={ruta("/ofertas")} className="font-medium text-lago-600">
              {textos.detalle.verOtras}
            </Link>
          }
        />
      );
    }
    return (
      <ErrorCarga
        mensaje={mensajeDeError(oferta.error, comun.errorGenerico)}
        reintentar={() => oferta.refetch()}
        textoReintentar={comun.reintentar}
      />
    );
  }
  const o = oferta.data;
  if (anonimo) return <VistaPreviaSalida oferta={o} textos={textos.detalle} />;
  const fotos = (
    o.fotos.length > 0
      ? o.fotos
      : o.lugar.fotoUrl
        ? [{ id: "lugar", url: o.lugar.fotoUrl }]
        : []
  ).map((f, i) => ({
    id: f.id,
    url: f.url,
    alt: i === 0 ? o.titulo : `${o.titulo} (${i + 1})`,
  }));

  return (
    // En escritorio, el panel para unirse va fijo a la derecha. En el celular va entre los datos y el resto, para que
    // "quiénes van" y "Quiero ir" se vean sin bajar hasta el final.
    <article className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:grid-rows-[auto_1fr] lg:gap-x-14">
      <div className="flex flex-col gap-8 lg:col-start-1">
        <div>
          <CabeceraPublicacion oferta={o} textos={textos.detalle} />
          <div className="-mx-4 sm:mx-0">
            <CarruselFotos
              fotos={fotos}
              sizes={`(min-width: 1024px) 720px, ${enCelular(100)}`}
              className="aspect-[4/3] sm:aspect-[3/2] sm:rounded-3xl"
              textos={{
                anterior: comun.fotoAnterior,
                siguiente: comun.fotoSiguiente,
                posicion: (n, total) => interpolar(comun.fotoPosicion, { n, total }),
              }}
              vacio={
                <div aria-hidden className="flex size-full items-center justify-center text-tinta-suave">
                  <Icono nombre="altitud" className="size-12" strokeWidth={1.25} />
                </div>
              }
            />
          </div>
          <h1 className="mt-6 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{o.titulo}</h1>
          <ChipsCategorias codigos={o.categorias} etiqueta={textos.detalle.categorias} className="mt-4" />
        </div>
        {/* La fecha va en el panel, como sticker. */}
        <dl className="grid gap-5 sm:grid-cols-2">
          <Dato icono={<Icono nombre="duracion" className="size-5" />} titulo={textos.detalle.duracion}>
            {duracion(o.duracionMin)}
          </Dato>
          <Dato icono={<Languages className="size-5" />} titulo={textos.detalle.idiomas}>
            {nombresIdiomas(o.idiomas)}
          </Dato>
          <div className="sm:col-span-2">
            <Dato icono={<MapPinned className="size-5" />} titulo={textos.detalle.puntoEncuentro}>
              {o.puntoEncuentro}
            </Dato>
          </div>
        </dl>
      </div>
      <aside className="flex min-w-0 flex-col gap-4 border-t border-linea pt-8 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-16 lg:self-start lg:border-0 lg:pt-0">
        <PanelUnirse oferta={o} textos={textos.detalle} />
        <BotonReportar tipo="OFERTA" objetivoId={o.id} textos={textosReportes} className="self-center" />
      </aside>
      <div className="flex flex-col gap-8 lg:col-start-1">
        <Anfitrion persona={o.anfitrion} textos={textos.detalle} />
        <div>
          <h2 className="mb-3 text-xl font-semibold">{textos.detalle.queHaremos}</h2>
          <p className="leading-relaxed whitespace-pre-line text-pretty text-tinta-suave">{o.descripcion}</p>
        </div>
        <p className="text-xs text-tinta-suave">{interpolar(textos.detalle.horaLocal, { zona: o.lugar.zonaHoraria })}</p>
      </div>
    </article>
  );
}
