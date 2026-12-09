"use client";

import { useMemo } from "react";
import { useComun, useRuta } from "@/components/app/contexto";
import { Boton } from "@/components/ui/boton";
import { ErrorCarga, Vacio } from "@/components/ui/estados";
import { Paginacion } from "@/components/ui/paginacion";
import { Rejilla, RejillaCargando } from "@/components/ui/rejilla";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { desdeClave, rangoDelDia, rangoFinde, type Rango } from "@/lib/dias";
import { interpolar } from "@/lib/formato";
import { useFiltrosUrl } from "@/lib/use-filtros-url";
import { useUbicacion } from "@/lib/use-ubicacion";
import { FiltrosSalidas, type Filtros } from "./filtros-salidas";
import { TarjetaOferta } from "./tarjeta-oferta";
import { useBuscarOfertas } from "./use-ofertas";

type Textos = Diccionario["ofertas"];

/** "finde" o un día "AAAA-MM-DD" → el rango de fechas para el backend; nada → sin filtro. */
function rangoDe(cuando: string | null): Rango | undefined {
  if (cuando === "finde") return rangoFinde(new Date());
  const dia = cuando ? desdeClave(cuando) : null;
  return dia ? rangoDelDia(dia) : undefined;
}

/**
 * Buscar salidas como en una red social: sin formulario, tres botones (cuándo, dónde, qué) que abren su panel, y
 * los resultados debajo. Los filtros van en la URL (`?cuando=&region=&categoria=`); la
 * ubicación de "Cerca de mí" no (se pide cada vez, nunca se guarda).
 */
export function ExplorarOfertas({ textos }: { textos: Textos }) {
  const comun = useComun();
  const ruta = useRuta();
  const filtros = useFiltrosUrl();
  const { ubicacion, estado, pedir, olvidar } = useUbicacion();
  const t = textos.explorar;
  const cuando = filtros.leer("cuando");
  const region = filtros.leer("region");
  const categoria = filtros.leer("categoria") ?? undefined;
  const pagina = Number(filtros.leer("pagina") ?? 0) || 0;
  const rango = useMemo(() => rangoDe(cuando), [cuando]);

  const busqueda = useBuscarOfertas({
    region: region ?? undefined,
    categoria,
    desde: rango?.desde,
    hasta: rango?.hasta,
    cerca: ubicacion ?? undefined,
    pagina,
  });

  const hayFiltros = Boolean(cuando || region || categoria || ubicacion);
  const limpiar = () => {
    olvidar();
    filtros.cambiar({ cuando: null, region: null, categoria: null, pagina: null });
  };
  // "Cerca de mí" y una región se excluyen: elegir uno quita el otro.
  const alPedirCerca = () => {
    if (ubicacion) return olvidar();
    filtros.cambiar({ region: null, pagina: null });
    pedir();
  };
  const alElegirRegion = (slug: string | null) => {
    olvidar();
    filtros.cambiar({ region: slug, pagina: null });
  };
  const total = busqueda.data?.totalElements ?? 0;
  const f: Filtros = {
    cuando,
    region,
    categoria,
    cerca: ubicacion !== null,
    buscandoUbicacion: estado === "buscando",
    elegirCuando: (c) => filtros.cambiar({ cuando: c, pagina: null }),
    elegirRegion: alElegirRegion,
    elegirCategoria: (c) => filtros.cambiar({ categoria: c ?? null, pagina: null }),
    alternarCerca: alPedirCerca,
  };

  return (
    <>
      <div className="mb-8">
        <FiltrosSalidas f={f} textos={t} alLimpiar={hayFiltros ? limpiar : undefined} />
      </div>

      {busqueda.isPending ? (
        <RejillaCargando />
      ) : busqueda.isError ? (
        <ErrorCarga mensaje={mensajeDeError(busqueda.error, comun.errorGenerico)} reintentar={() => busqueda.refetch()} textoReintentar={comun.reintentar} />
      ) : busqueda.data.content.length === 0 ? (
        <Vacio
          titulo={hayFiltros ? t.sinResultados : t.sinOfertas}
          texto={hayFiltros ? t.sinResultadosAyuda : t.sinOfertasAyuda}
          accion={
            hayFiltros && (
              <Boton variante="secundario" onClick={limpiar}>
                {t.limpiar}
              </Boton>
            )
          }
        />
      ) : (
        <div aria-busy={busqueda.isFetching}>
          <p aria-live="polite" className="mb-5 text-lg font-bold tracking-tight">
            {total === 1 ? t.unResultado : interpolar(t.resultados, { n: total })}
          </p>
          <Rejilla>
            {busqueda.data.content.map((o) => (
              <TarjetaOferta key={o.id} oferta={o} href={ruta(`/ofertas/${o.id}`)} textos={textos.tarjeta} />
            ))}
          </Rejilla>
          <Paginacion pagina={pagina} totalPaginas={busqueda.data.totalPages} alCambiar={(p) => filtros.cambiar({ pagina: p ? String(p) : null })} anterior={comun.anterior} siguiente={comun.siguiente} />
        </div>
      )}
    </>
  );
}
