"use client";

import { useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Grid3x3, Star } from "lucide-react";
import { useComun } from "@/components/app/contexto";
import { Cargando, ErrorCarga, Vacio } from "@/components/ui/estados";
import { Pestanas } from "@/components/ui/pestanas";
import { Icono } from "@/components/ui/iconos";
import { useBuscarOfertas } from "@/features/ofertas/use-ofertas";
import { RejillaPublicaciones } from "@/features/publicaciones/rejilla-publicaciones";
import { usePublicacionesDe } from "@/features/publicaciones/use-publicaciones";
import { ListaResenas, ResumenEstrellas } from "@/features/resenas/lista-resenas";
import { useResumenResenas } from "@/features/resenas/use-resenas";
import type { Diccionario } from "@/i18n/diccionarios";
import { ErrorApi, mensajeDeError } from "@/lib/api/errores";
import { useSesion } from "@/lib/sesion/almacen";
import { cambiarParametro } from "@/lib/url";
import { useParametro } from "@/lib/use-parametro";
import { CabeceraPerfil, LugaresQueConoce, type PestanaPerfil } from "./cabecera-perfil";
import { ExperienciasAnfitrion } from "./experiencias-anfitrion";
import { useAnfitrion } from "./use-anfitriones";

type Props = {
  textos: Diccionario["anfitriones"];
  textosPublicaciones: Diccionario["publicaciones"];
  textosResenas: Diccionario["resenas"];
  textosReportes: Diccionario["reportes"];
  textosTarjeta: Diccionario["ofertas"]["tarjeta"];
};

const ID_PANEL = "contenido-perfil";

/** La pestaña vive en la URL (`?ver=`) para que "atrás" y los enlaces compartidos la respeten. */
function usePestana(): [PestanaPerfil, (p: PestanaPerfil) => void] {
  const parametros = useSearchParams();
  const ver = parametros.get("ver");
  // Un enlace a una publicación (`?p=`) siempre abre su pestaña: el visor vive en la rejilla.
  const pestana: PestanaPerfil = parametros.get("p") ? "publicaciones" : ver === "experiencias" || ver === "resenas" ? ver : "publicaciones";
  return [pestana, (p) => cambiarParametro("ver", p === "publicaciones" ? null : p)];
}

/** El perfil público de un anfitrión, como un perfil de Instagram: la cabecera y, debajo, sus publicaciones, experiencias y reseñas. */
export function PerfilAnfitrion({ textos, textosPublicaciones, textosResenas, textosReportes, textosTarjeta }: Props) {
  const id = useParametro("id");
  const comun = useComun();
  const perfil = useAnfitrion(id);
  const esPropio = useSesion((s) => s.cuenta?.id === id);
  const [pestana, elegirPestana] = usePestana();
  const pestanas = useRef<HTMLDivElement>(null);

  // Las cifras salen de las mismas consultas que llenan las pestañas: abrir una no vuelve a pedir nada.
  const publicaciones = usePublicacionesDe(id);
  const experiencias = useBuscarOfertas({ anfitrion: id, pagina: 0 });
  const resenas = useResumenResenas(id);

  if (perfil.isPending) return <Cargando texto={comun.cargando} />;
  if (perfil.isError) {
    if (perfil.error instanceof ErrorApi && (perfil.error.status === 404 || perfil.error.status === 400)) {
      return <Vacio titulo={textos.publico.noEncontrado} />;
    }
    return <ErrorCarga mensaje={mensajeDeError(perfil.error, comun.errorGenerico)} reintentar={() => perfil.refetch()} textoReintentar={comun.reintentar} />;
  }
  const a = perfil.data;
  const t = textos.publico;

  // Desde una cifra o "Ver experiencias": cambia la pestaña y la trae a la vista.
  const irA = (p: PestanaPerfil) => {
    elegirPestana(p);
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pestanas.current?.scrollIntoView({ behavior: reducido ? "auto" : "smooth", block: "start" });
  };

  return (
    <article className="mx-auto max-w-4xl">
      <CabeceraPerfil
        anfitrion={a}
        esPropio={esPropio}
        cifras={{ publicaciones: publicaciones.data?.pages[0]?.totalElements, experiencias: experiencias.data?.totalElements, resenas: resenas.data }}
        alElegir={irA}
        textos={textos}
        textosReportes={textosReportes}
      />
      <LugaresQueConoce lugares={a.lugares} titulo={t.lugares} />

      <div ref={pestanas} className="mt-8 scroll-mt-16 sm:mt-12 lg:scroll-mt-4">
        <Pestanas
          variante="perfil"
          etiqueta={t.pestanas.etiqueta}
          idPanel={ID_PANEL}
          valor={pestana}
          alCambiar={elegirPestana}
          opciones={[
            { valor: "publicaciones", texto: t.pestanas.publicaciones, icono: <Grid3x3 aria-hidden className="size-4" /> },
            { valor: "experiencias", texto: t.pestanas.experiencias, icono: <Icono nombre="fecha" aria-hidden className="size-4" /> },
            { valor: "resenas", texto: t.pestanas.resenas, icono: <Star aria-hidden className="size-4" /> },
          ]}
        />
      </div>

      <div id={ID_PANEL} role="tabpanel" aria-label={t.pestanas[pestana]} className="pt-0.5 sm:pt-1">
        {pestana === "publicaciones" && <RejillaPublicaciones anfitrion={a} esPropio={esPropio} textos={textosPublicaciones} textosReportes={textosReportes} />}
        {pestana === "experiencias" && <ExperienciasAnfitrion anfitrionId={a.id} esPropio={esPropio} textos={t} textosTarjeta={textosTarjeta} />}
        {pestana === "resenas" && (
          <div className="mx-auto flex max-w-2xl flex-col gap-6 pt-8">
            <ResumenEstrellas anfitrionId={a.id} textos={textosResenas} />
            <ListaResenas anfitrionId={a.id} textos={textosResenas} textosReportes={textosReportes} />
          </div>
        )}
      </div>
    </article>
  );
}
