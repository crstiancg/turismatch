"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Compass } from "lucide-react";
import { useComun, useRuta } from "@/components/app/contexto";
import { botonVariantes } from "@/components/ui/boton";
import { ErrorCarga, Vacio } from "@/components/ui/estados";
import { FotoAnfitrion } from "./foto-anfitrion";
import { intercalar } from "./intercalar";
import { Publicacion, PublicacionCargando, type TextosPublicacion } from "./publicacion";
import { sinRepetir } from "./sin-repetir";
import { type ModoFeed, useFeed, usePublicacionesDelFeed, useValoraciones } from "./use-feed";
import type { Diccionario } from "@/i18n/diccionarios";

type Textos = Diccionario["feed"];

/** Columna central: las salidas del modo elegido y, cada dos, una publicación de un anfitrión; con scroll infinito. */
export function Feed({ modo, textos }: { modo: ModoFeed; textos: Textos }) {
  const comun = useComun();
  const ruta = useRuta();
  const feed = useFeed(modo);
  const fotos = usePublicacionesDelFeed(modo);
  const ofertas = sinRepetir(feed.data?.pages.flatMap((p) => p.content) ?? []);
  const publicaciones = sinRepetir(fotos.data?.pages.flatMap((p) => p.content) ?? []);
  // Si fallan las publicaciones, el inicio sigue con las salidas: no se pierde todo por una parte.
  const elementos = intercalar(ofertas, fotos.isError ? [] : publicaciones, !feed.hasNextPage);
  const valoraciones = useValoraciones(ofertas.map((o) => o.anfitrion.id));
  const final = useRef<HTMLDivElement>(null);
  const hayMas = feed.hasNextPage || (!fotos.isError && fotos.hasNextPage);
  const cargando = feed.isFetchingNextPage || fotos.isFetchingNextPage;
  const { hasNextPage: masSalidas, fetchNextPage: siguientesSalidas } = feed;
  const { hasNextPage: masFotos, fetchNextPage: siguientesFotos } = fotos;

  // Al acercarse al final se pide la siguiente página de lo que falte (sin botón "cargar más").
  useEffect(() => {
    const nodo = final.current;
    if (!nodo || !hayMas) return;
    const observador = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || cargando) return;
        if (masSalidas) void siguientesSalidas();
        if (masFotos) void siguientesFotos();
      },
      { rootMargin: "800px 0px" },
    );
    observador.observe(nodo);
    return () => observador.disconnect();
  }, [hayMas, cargando, masSalidas, masFotos, siguientesSalidas, siguientesFotos]);

  if (feed.isPending || fotos.isPending) {
    return (
      <div className="flex flex-col gap-8">
        <PublicacionCargando />
        <PublicacionCargando />
      </div>
    );
  }
  if (feed.isError) return <ErrorCarga mensaje={comun.errorGenerico} reintentar={() => void feed.refetch()} textoReintentar={comun.reintentar} />;
  if (elementos.length === 0 && modo === "siguiendo") {
    return (
      <Vacio
        titulo={textos.siguiendo.vacio}
        texto={textos.siguiendo.vacioAyuda}
        accion={
          <Link href={ruta("/anfitriones")} className={botonVariantes({ variante: "secundario" })}>
            {textos.siguiendo.buscar}
          </Link>
        }
      />
    );
  }
  if (elementos.length === 0) {
    return (
      <Vacio
        titulo={textos.vacio}
        texto={textos.vacioAyuda}
        accion={
          <Link href={ruta("/lugares")} className={botonVariantes({ variante: "secundario" })}>
            {textos.verLugares}
          </Link>
        }
      />
    );
  }

  const textosPublicacion: TextosPublicacion = textos.publicacion;
  return (
    <div className="flex flex-col gap-8">
      {elementos.map((e, i) =>
        e.tipo === "salida" ? (
          <Publicacion key={e.salida.id} oferta={e.salida} valoracion={valoraciones.data?.[e.salida.anfitrion.id]} textos={textosPublicacion} prioridad={i === 0} />
        ) : (
          <FotoAnfitrion key={`p-${e.publicacion.id}`} publicacion={e.publicacion} textos={textos.fotoAnfitrion} textoVerificado={textosPublicacion.verificado} />
        ),
      )}
      <div ref={final} aria-hidden />
      {cargando && <PublicacionCargando />}
      {!hayMas && (
        <p className="flex flex-col items-center gap-3 py-10 text-center text-sm text-tinta-suave">
          <Compass aria-hidden className="size-6" />
          {textos.alDia}
          <Link href={ruta("/ofertas")} className={botonVariantes({ variante: "secundario", tamano: "sm" })}>
            {textos.buscarPorFecha}
          </Link>
        </p>
      )}
    </div>
  );
}
