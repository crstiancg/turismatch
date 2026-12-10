"use client";

import Link from "next/link";
import { useComun, useRuta } from "@/components/app/contexto";
import { Mapa } from "@/components/mapa/mapa";
import { Avatar } from "@/components/ui/avatar";
import { CarruselFotos } from "@/components/ui/carrusel-fotos";
import { Cargando, ErrorCarga, Vacio } from "@/components/ui/estados";
import { Seccion } from "@/components/ui/seccion";
import { Icono } from "@/components/ui/iconos";
import { TarjetaAnfitrion } from "@/features/anfitriones/tarjeta-anfitrion";
import { useAnfitriones } from "@/features/anfitriones/use-anfitriones";
import { Publicacion, type TextosPublicacion } from "@/features/feed/publicacion";
import { useValoraciones } from "@/features/feed/use-feed";
import { useBuscarOfertas } from "@/features/ofertas/use-ofertas";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { ErrorApi, mensajeDeError } from "@/lib/api/errores";
import { interpolar } from "@/lib/formato";
import { useParametro } from "@/lib/use-parametro";
import { useLugar } from "./use-lugares";
import { enCelular } from "@/lib/tamano-foto";

type Textos = Diccionario["lugares"];

const enlace = "text-sm font-medium text-lago-600 hover:underline dark:text-lago-100";

/** Título grande y luego la foto a todo lo ancho. El texto no va sobre la foto: así no hace falta oscurecerla. */
function Portada({ lugar, textos, anfitriones }: { lugar: Esquemas["LugarDetalle"]; textos: Textos; anfitriones: Esquemas["AnfitrionTarjeta"][] }) {
  const comun = useComun();
  const fotos = lugar.fotos.map((f, i) => ({ id: f.id, url: f.url, alt: i === 0 ? lugar.nombre : `${lugar.nombre} (${i + 1})`, credito: f.credito }));
  return (
    <header className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-tinta-suave">
            {textos.categorias[lugar.categoria]} · {lugar.ciudad}, {lugar.region}
            {lugar.altitudM != null && ` · ${interpolar(textos.detalle.altitud, { m: lugar.altitudM.toLocaleString() })}`}
            {lugar.estado === "BORRADOR" && <span className="ml-2 rounded-full bg-acento-100 px-2 py-0.5 text-xs font-semibold text-acento-600">{textos.detalle.borrador}</span>}
          </p>
          <h1 className="mt-2 text-5xl font-semibold tracking-tight text-balance sm:text-7xl">{lugar.nombre}</h1>
          <p className="mt-4 text-xl leading-relaxed text-pretty text-tinta-suave">{lugar.resumen}</p>
        </div>
        <QuienesLoConocen anfitriones={anfitriones} textos={textos} />
      </div>
      <div className="-mx-4 sm:mx-0">
        <CarruselFotos
          fotos={fotos}
          sizes={`(min-width: 1152px) 1152px, ${enCelular(100)}`}
          className="aspect-[4/3] sm:aspect-[16/9] sm:rounded-3xl lg:aspect-[2/1]"
          textos={{ anterior: comun.fotoAnterior, siguiente: comun.fotoSiguiente, posicion: (n, total) => interpolar(comun.fotoPosicion, { n, total }) }}
          vacio={
            <div aria-hidden className="flex size-full items-center justify-center bg-superficie text-tinta-suave">
              <Icono nombre="altitud" className="size-12" strokeWidth={1.25} />
            </div>
          }
        />
      </div>
    </header>
  );
}

/** Quién conoce el lugar, en una línea: la prueba social antes de leer nada más. */
function QuienesLoConocen({ anfitriones, textos }: { anfitriones: Esquemas["AnfitrionTarjeta"][]; textos: Textos }) {
  if (anfitriones.length === 0) return null;
  return (
    <a href="#lugar-anfitriones" className="flex shrink-0 items-center gap-3 self-start rounded-full py-1 pr-3 pl-1 hover:bg-superficie lg:self-end">
      <span className="flex -space-x-2">
        {anfitriones.slice(0, 4).map((a) => (
          <Avatar key={a.id} nombre={a.nombre} fotoUrl={a.fotoUrl} tamano="sm" className="ring-2 ring-fondo" />
        ))}
      </span>
      <span className="text-sm">
        <span className="font-medium">{textos.detalle.conocenElLugar}:</span>{" "}
        <span className="text-tinta-suave">{anfitriones.map((a) => a.nombre.split(" ")[0]).join(", ")}</span>
      </span>
    </a>
  );
}

function OfertasDelLugar({ slug, textos, textosPublicacion }: { slug: string; textos: Textos; textosPublicacion: TextosPublicacion }) {
  const ruta = useRuta();
  const ofertas = useBuscarOfertas({ lugar: slug, pagina: 0, tamano: 6 });
  const lista = ofertas.data?.content ?? [];
  const valoraciones = useValoraciones(lista.map((o) => o.anfitrion.id));
  if (ofertas.isPending || ofertas.isError) return null;
  return (
    <Seccion
      id="lugar-ofertas"
      titulo={textos.detalle.experiencias}
      accion={ofertas.data.totalElements > 6 && <Link href={`${ruta("/ofertas")}?lugar=${slug}`} className={enlace}>{textos.detalle.verTodas}</Link>}
    >
      {lista.length === 0 ? (
        <Vacio titulo={textos.detalle.sinExperiencias} texto={textos.detalle.sinExperienciasAyuda} />
      ) : (
        <div className="-mx-4 grid gap-x-8 gap-y-4 sm:mx-0 md:grid-cols-2">
          {lista.map((o) => (
            <Publicacion key={o.id} oferta={o} valoracion={valoraciones.data?.[o.anfitrion.id]} textos={textosPublicacion} />
          ))}
        </div>
      )}
    </Seccion>
  );
}

export function DetalleLugar({ textos, textosPublicacion }: { textos: Textos; textosPublicacion: TextosPublicacion }) {
  const slug = useParametro("slug");
  const comun = useComun();
  const ruta = useRuta();
  const lugar = useLugar(slug);
  const anfitriones = useAnfitriones(slug);

  if (lugar.isPending) return <Cargando texto={comun.cargando} />;
  if (lugar.isError) {
    if (lugar.error instanceof ErrorApi && lugar.error.status === 404) {
      return <Vacio titulo={textos.detalle.noEncontrado} accion={<Link href={ruta("/lugares")} className={enlace}>{textos.detalle.volver}</Link>} />;
    }
    return <ErrorCarga mensaje={mensajeDeError(lugar.error, comun.errorGenerico)} reintentar={() => lugar.refetch()} textoReintentar={comun.reintentar} />;
  }
  const l = lugar.data;
  const listaAnfitriones = anfitriones.data?.content ?? [];
  const practica = [
    { titulo: textos.detalle.comoLlegar, texto: l.comoLlegar },
    { titulo: textos.detalle.clima, texto: l.clima },
    { titulo: textos.detalle.consejos, texto: l.consejos },
  ].filter((p): p is { titulo: string; texto: string } => Boolean(p.texto));

  return (
    <article>
      <Portada lugar={l} textos={textos} anfitriones={listaAnfitriones} />

      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="max-w-2xl text-lg leading-relaxed whitespace-pre-line text-pretty">{l.descripcion}</div>
        <aside className="flex flex-col gap-6">
          {practica.length > 0 && (
            <section aria-labelledby="lugar-practico">
              <h2 id="lugar-practico" className="text-base font-semibold">
                {textos.detalle.antesDeIr}
              </h2>
              <dl className="mt-2 divide-y divide-linea">
                {practica.map((p) => (
                  <div key={p.titulo} className="py-4">
                    <dt className="text-sm font-medium">{p.titulo}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-pretty text-tinta-suave">{p.texto}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          <Mapa puntos={[{ id: l.id, latitud: l.latitud, longitud: l.longitud, titulo: l.nombre }]} centro={{ latitud: l.latitud, longitud: l.longitud }} zoom={11} etiqueta={interpolar(textos.detalle.mapaDe, { nombre: l.nombre })} className="h-64 rounded-3xl" />
        </aside>
      </div>

      <OfertasDelLugar slug={l.slug} textos={textos} textosPublicacion={textosPublicacion} />

      {listaAnfitriones.length > 0 && (
        <Seccion id="lugar-anfitriones" titulo={textos.detalle.anfitriones}>
          <div className="grid divide-y divide-linea border-y border-linea md:grid-cols-2 md:gap-x-12 md:divide-y-0 md:border-y-0">
            {listaAnfitriones.map((a) => (
              <TarjetaAnfitrion key={a.id} anfitrion={a} href={ruta(`/anfitriones/${a.id}`)} verificado={textos.detalle.verificado} />
            ))}
          </div>
        </Seccion>
      )}
    </article>
  );
}
