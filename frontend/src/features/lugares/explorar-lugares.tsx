"use client";

import { useState } from "react";
import { LocateFixed, Search } from "lucide-react";
import { useComun, useRuta } from "@/components/app/contexto";
import { Mapa } from "@/components/mapa/mapa";
import { Boton } from "@/components/ui/boton";
import { Entrada } from "@/components/ui/campo";
import { ErrorCarga, Vacio } from "@/components/ui/estados";
import { Paginacion } from "@/components/ui/paginacion";
import { Segmentado } from "@/components/ui/segmentado";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { interpolar } from "@/lib/formato";
import { useFiltrosUrl } from "@/lib/use-filtros-url";
import { useRetardado } from "@/lib/use-retardado";
import { useUbicacion } from "@/lib/use-ubicacion";
import { cn } from "@/lib/utils";
import { CATEGORIAS, esCategoria } from "./categorias";
import { MosaicoLugares, MosaicoLugaresCargando, TarjetaLugar } from "./tarjeta-lugar";
import { useBuscarLugares, useLugaresDelMapa } from "./use-lugares";

type Textos = Diccionario["lugares"];

function VistaMapa({ textos }: { textos: Textos }) {
  const ruta = useRuta();
  const comun = useComun();
  const { data, isError, error } = useLugaresDelMapa();
  if (isError) return <ErrorCarga mensaje={mensajeDeError(error, comun.errorGenerico)} textoReintentar={comun.reintentar} />;
  const puntos = (data ?? []).map((l) => ({ id: l.id, latitud: l.latitud, longitud: l.longitud, titulo: l.nombre, href: ruta(`/lugares/${l.slug}`) }));
  return <Mapa puntos={puntos} etiqueta={textos.mapaEtiqueta} className="h-[65vh]" />;
}

export function ExplorarLugares({ textos }: { textos: Textos }) {
  const comun = useComun();
  const ruta = useRuta();
  const filtros = useFiltrosUrl();
  const [texto, setTexto] = useState(filtros.leer("q") ?? "");
  const textoRetardado = useRetardado(texto.trim());
  const categoria = filtros.leer("categoria");
  const vista = filtros.leer("vista") === "mapa" ? "mapa" : "lista";
  const pagina = Number(filtros.leer("pagina") ?? 0) || 0;
  const { ubicacion, estado: estadoUbicacion, pedir, olvidar } = useUbicacion();

  const busqueda = useBuscarLugares({
    texto: textoRetardado,
    categoria: esCategoria(categoria) ? categoria : undefined,
    cerca: ubicacion ?? undefined,
    pagina,
  });

  const alEscribir = (v: string) => {
    setTexto(v);
    filtros.cambiar({ q: v.trim(), pagina: null });
  };

  return (
    <>
      <div className="mb-8 flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-tinta-suave" />
            <Entrada type="search" value={texto} onChange={(e) => alEscribir(e.target.value)} placeholder={textos.buscarPlaceholder} aria-label={textos.buscar} className="pl-11" />
          </div>
          <div className="flex items-center gap-2">
            <Boton
              variante={ubicacion ? "primario" : "secundario"}
              cargando={estadoUbicacion === "buscando"}
              onClick={ubicacion ? olvidar : pedir}
              aria-pressed={ubicacion !== null}
            >
              <LocateFixed aria-hidden className="size-4" />
              {textos.cercaDeMi}
            </Boton>
            <Segmentado
              etiqueta={textos.vista}
              valor={vista}
              alCambiar={(v) => filtros.cambiar({ vista: v === "mapa" ? "mapa" : null })}
              opciones={[
                { valor: "lista", texto: textos.lista },
                { valor: "mapa", texto: textos.mapa },
              ]}
            />
          </div>
        </div>
        {estadoUbicacion === "denegada" && <p className="text-sm text-tinta-suave">{textos.ubicacionDenegada}</p>}
        {vista === "lista" && (
          <div role="group" aria-label={textos.categoria} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {[null, ...CATEGORIAS].map((c) => {
              const activa = (c ?? null) === (esCategoria(categoria) ? categoria : null);
              return (
                <button
                  key={c ?? "todas"}
                  type="button"
                  aria-pressed={activa}
                  onClick={() => filtros.cambiar({ categoria: c, pagina: null })}
                  className={cn(
                    "min-h-10 shrink-0 rounded-full border px-4 text-sm",
                    activa ? "border-tinta bg-tinta text-fondo" : "border-linea text-tinta-suave hover:text-tinta",
                  )}
                >
                  {c ? textos.categorias[c] : textos.todas}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {vista === "mapa" ? (
        <VistaMapa textos={textos} />
      ) : busqueda.isPending ? (
        <MosaicoLugaresCargando />
      ) : busqueda.isError ? (
        <ErrorCarga mensaje={mensajeDeError(busqueda.error, comun.errorGenerico)} reintentar={() => busqueda.refetch()} textoReintentar={comun.reintentar} />
      ) : busqueda.data.content.length === 0 ? (
        <Vacio titulo={textos.sinResultados} texto={textos.sinResultadosAyuda} />
      ) : (
        <div aria-busy={busqueda.isFetching}>
          <MosaicoLugares>
            {busqueda.data.content.map((l, i) => (
              <TarjetaLugar
                key={l.id}
                lugar={l}
                prioridad={i < 3}
                href={ruta(`/lugares/${l.slug}`)}
                categoria={`${textos.categorias[l.categoria]} · ${l.ciudad}`}
                distancia={l.distanciaKm == null ? undefined : interpolar(textos.aKm, { km: Math.round(l.distanciaKm) })}
              />
            ))}
          </MosaicoLugares>
          <Paginacion
            pagina={pagina}
            totalPaginas={busqueda.data.totalPages}
            alCambiar={(p) => filtros.cambiar({ pagina: p ? String(p) : null })}
            anterior={comun.anterior}
            siguiente={comun.siguiente}
          />
        </div>
      )}
    </>
  );
}
