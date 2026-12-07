"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Compass } from "lucide-react";
import { useComun, useRuta } from "@/components/app/contexto";
import { botonVariantes } from "@/components/ui/boton";
import { ErrorCarga, Vacio } from "@/components/ui/estados";
import { Publicacion, PublicacionCargando, type TextosPublicacion } from "./publicacion";
import { sinRepetir } from "./sin-repetir";
import { useFeed, useValoraciones } from "./use-feed";
import type { Diccionario } from "@/i18n/diccionarios";

type Textos = Diccionario["feed"];

/** Columna central: experiencias próximas como publicaciones, con scroll infinito. */
export function Feed({ textos }: { textos: Textos }) {
  const comun = useComun();
  const ruta = useRuta();
  const feed = useFeed();
  const ofertas = sinRepetir(feed.data?.pages.flatMap((p) => p.content) ?? []);
  const valoraciones = useValoraciones(ofertas.map((o) => o.anfitrion.id));
  const final = useRef<HTMLDivElement>(null);
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = feed;

  // Al acercarse al final se pide la siguiente página (sin botón "cargar más").
  useEffect(() => {
    const nodo = final.current;
    if (!nodo || !hasNextPage) return;
    const observador = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !isFetchingNextPage) void fetchNextPage();
      },
      { rootMargin: "800px 0px" },
    );
    observador.observe(nodo);
    return () => observador.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (feed.isPending) {
    return (
      <div className="flex flex-col gap-8">
        <PublicacionCargando />
        <PublicacionCargando />
      </div>
    );
  }
  if (feed.isError) return <ErrorCarga mensaje={comun.errorGenerico} reintentar={() => void feed.refetch()} textoReintentar={comun.reintentar} />;
  if (ofertas.length === 0) {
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
      {ofertas.map((o, i) => (
        <Publicacion key={o.id} oferta={o} valoracion={valoraciones.data?.[o.anfitrion.id]} textos={textosPublicacion} prioridad={i === 0} />
      ))}
      <div ref={final} aria-hidden />
      {isFetchingNextPage && <PublicacionCargando />}
      {!hasNextPage && (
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
