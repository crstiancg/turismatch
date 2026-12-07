"use client";

import Link from "next/link";
import { useComun, useIdioma, useRuta } from "@/components/app/contexto";
import { useNombresIdiomas } from "@/components/app/elegir-idiomas";
import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { Cargando, ErrorCarga, Vacio } from "@/components/ui/estados";
import { Seccion } from "@/components/ui/seccion";
import { BotonReportar } from "@/features/moderacion/boton-reportar";
import { ListaResenas, ResumenEstrellas } from "@/features/resenas/lista-resenas";
import type { Diccionario } from "@/i18n/diccionarios";
import { ErrorApi, mensajeDeError } from "@/lib/api/errores";
import { fecha, interpolar } from "@/lib/formato";
import { useParametro } from "@/lib/use-parametro";
import { InsigniaVerificado } from "./insignia-verificado";
import { useAnfitrion } from "./use-anfitriones";

type Props = { textos: Diccionario["anfitriones"]; textosResenas: Diccionario["resenas"]; textosReportes: Diccionario["reportes"] };

export function PerfilAnfitrion({ textos, textosResenas, textosReportes }: Props) {
  const id = useParametro("id");
  const comun = useComun();
  const idioma = useIdioma();
  const ruta = useRuta();
  const nombresIdiomas = useNombresIdiomas();
  const perfil = useAnfitrion(id);

  if (perfil.isPending) return <Cargando texto={comun.cargando} />;
  if (perfil.isError) {
    if (perfil.error instanceof ErrorApi && (perfil.error.status === 404 || perfil.error.status === 400)) {
      return <Vacio titulo={textos.publico.noEncontrado} />;
    }
    return <ErrorCarga mensaje={mensajeDeError(perfil.error, comun.errorGenerico)} reintentar={() => perfil.refetch()} textoReintentar={comun.reintentar} />;
  }
  const a = perfil.data;

  return (
    <article className="mx-auto max-w-3xl">
      <header className="flex flex-col items-center gap-4 text-center">
        <Avatar nombre={a.nombre} fotoUrl={a.fotoUrl} tamano="lg" />
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{a.nombre}</h1>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
            <InsigniaVerificado texto={textos.verificado} />
            <ResumenEstrellas anfitrionId={a.id} textos={textosResenas} />
          </div>
          <p className="mt-2 text-sm text-tinta-suave">{interpolar(textos.publico.verificadoDesde, { fecha: fecha(a.verificadoEn, idioma) })}</p>
        </div>
      </header>

      <p className="mt-10 text-lg leading-relaxed whitespace-pre-line text-pretty">{a.presentacion}</p>

      <dl className="mt-8 grid gap-6 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-tinta-suave">{textos.publico.idiomas}</dt>
          <dd className="mt-1 font-medium">{nombresIdiomas(a.idiomas)}</dd>
        </div>
        {a.especialidades.length > 0 && (
          <div>
            <dt className="text-sm text-tinta-suave">{textos.publico.especialidades}</dt>
            <dd className="mt-2 flex flex-wrap gap-2">
              {a.especialidades.map((e) => (
                <Chip key={e} tono="acento">
                  {e}
                </Chip>
              ))}
            </dd>
          </div>
        )}
      </dl>

      {a.lugares.length > 0 && (
        <Seccion id="anfitrion-lugares" titulo={textos.publico.lugares}>
          <ul className="flex flex-wrap gap-2">
            {a.lugares.map((l) => (
              <li key={l.id}>
                <Link href={ruta(`/lugares/${l.slug}`)} className="inline-flex min-h-10 items-center rounded-full border border-linea px-4 text-sm hover:border-lago-500">
                  {l.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </Seccion>
      )}

      <Seccion id="resenas" titulo={textosResenas.titulo}>
        <ListaResenas anfitrionId={a.id} textos={textosResenas} textosReportes={textosReportes} />
      </Seccion>

      <div className="mt-12 flex justify-center">
        <BotonReportar tipo="USUARIO" objetivoId={a.id} textos={textosReportes} />
      </div>
    </article>
  );
}
