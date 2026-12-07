"use client";

import { LocateFixed } from "lucide-react";
import { useComun, useRuta } from "@/components/app/contexto";
import { Boton } from "@/components/ui/boton";
import { Campo, Entrada, Selector } from "@/components/ui/campo";
import { ErrorCarga, Vacio } from "@/components/ui/estados";
import { Paginacion } from "@/components/ui/paginacion";
import { Rejilla, RejillaCargando } from "@/components/ui/rejilla";
import { useLugaresDelMapa } from "@/features/lugares/use-lugares";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { useFiltrosUrl } from "@/lib/use-filtros-url";
import { useUbicacion } from "@/lib/use-ubicacion";
import { TarjetaOferta } from "./tarjeta-oferta";
import { useBuscarOfertas } from "./use-ofertas";

type Textos = Diccionario["ofertas"];

/** "2026-12-20" (input date, hora del navegador) → instante ISO al inicio o al final de ese día. */
const inicioDelDia = (fecha: string | null) => (fecha ? new Date(`${fecha}T00:00:00`).toISOString() : undefined);
const finDelDia = (fecha: string | null) => (fecha ? new Date(`${fecha}T23:59:59`).toISOString() : undefined);

export function ExplorarOfertas({ textos }: { textos: Textos }) {
  const comun = useComun();
  const ruta = useRuta();
  const filtros = useFiltrosUrl();
  const lugares = useLugaresDelMapa();
  const { ubicacion, estado, pedir, olvidar } = useUbicacion();
  const lugar = filtros.leer("lugar") ?? "";
  const desde = filtros.leer("desde");
  const hasta = filtros.leer("hasta");
  const pagina = Number(filtros.leer("pagina") ?? 0) || 0;

  const busqueda = useBuscarOfertas({
    lugar: lugar || undefined,
    desde: inicioDelDia(desde),
    hasta: finDelDia(hasta),
    cerca: ubicacion ?? undefined,
    pagina,
  });

  const hayFiltros = Boolean(lugar || desde || hasta || ubicacion);

  return (
    <>
      <div className="mb-10 grid gap-3 border-b border-linea pb-8 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto] lg:items-end">
        <Campo id="filtro-lugar" etiqueta={textos.explorar.lugar}>
          <Selector id="filtro-lugar" value={lugar} onChange={(e) => filtros.cambiar({ lugar: e.target.value, pagina: null })}>
            <option value="">{textos.explorar.todosLosLugares}</option>
            {(lugares.data ?? []).map((l) => (
              <option key={l.id} value={l.slug}>
                {l.nombre}
              </option>
            ))}
          </Selector>
        </Campo>
        <Campo id="filtro-desde" etiqueta={textos.explorar.desde}>
          <Entrada id="filtro-desde" type="date" value={desde ?? ""} onChange={(e) => filtros.cambiar({ desde: e.target.value, pagina: null })} />
        </Campo>
        <Campo id="filtro-hasta" etiqueta={textos.explorar.hasta}>
          <Entrada id="filtro-hasta" type="date" value={hasta ?? ""} min={desde ?? undefined} onChange={(e) => filtros.cambiar({ hasta: e.target.value, pagina: null })} />
        </Campo>
        <Boton variante={ubicacion ? "primario" : "secundario"} cargando={estado === "buscando"} onClick={ubicacion ? olvidar : pedir} aria-pressed={ubicacion !== null}>
          <LocateFixed aria-hidden className="size-4" />
          {textos.explorar.cercaDeMi}
        </Boton>
      </div>

      {busqueda.isPending ? (
        <RejillaCargando />
      ) : busqueda.isError ? (
        <ErrorCarga mensaje={mensajeDeError(busqueda.error, comun.errorGenerico)} reintentar={() => busqueda.refetch()} textoReintentar={comun.reintentar} />
      ) : busqueda.data.content.length === 0 ? (
        <Vacio
          titulo={hayFiltros ? textos.explorar.sinResultados : textos.explorar.sinOfertas}
          texto={hayFiltros ? textos.explorar.sinResultadosAyuda : textos.explorar.sinOfertasAyuda}
          accion={
            hayFiltros && (
              <Boton variante="secundario" onClick={() => { olvidar(); filtros.cambiar({ lugar: null, desde: null, hasta: null, pagina: null }); }}>
                {textos.explorar.limpiar}
              </Boton>
            )
          }
        />
      ) : (
        <div aria-busy={busqueda.isFetching}>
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
