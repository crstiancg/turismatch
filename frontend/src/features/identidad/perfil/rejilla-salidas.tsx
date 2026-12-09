"use client";

import Link from "next/link";
import { Compass, Hourglass } from "lucide-react";
import { useRuta } from "@/components/app/contexto";
import { botonVariantes } from "@/components/ui/boton";
import { VacioConIcono } from "@/components/ui/estados";
import { Icono } from "@/components/ui/iconos";
import { InsigniaMosaico, MosaicoSalida, RejillaMosaicos } from "@/features/ofertas/mosaico-salida";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";

type Textos = Diccionario["perfil"];

/**
 * Las salidas del perfil propio en rejilla de fotos (`MosaicoSalida`, la misma del perfil de anfitrión), o su vacío.
 */
export function RejillaSalidas({ salidas, cargando, tipo, textos: t }: { salidas: Esquemas["SolicitudVista"][]; cargando: boolean; tipo: "proximas" | "fuiste"; textos: Textos }) {
  const ruta = useRuta();
  if (cargando) return <RejillaMosaicos cargando />;
  if (salidas.length === 0) {
    return tipo === "proximas" ? (
      <VacioConIcono
        icono={<Compass className="size-8" />}
        titulo={t.vacioProximas}
        texto={t.vacioProximasAyuda}
        accion={
          <Link href={ruta("/ofertas")} className={botonVariantes()}>
            {t.explorar}
          </Link>
        }
      />
    ) : (
      <VacioConIcono icono={<Icono nombre="fecha" className="size-8" />} titulo={t.vacioFuiste} texto={t.vacioFuisteAyuda} />
    );
  }
  return (
    <RejillaMosaicos>
      {salidas.map((s) => (
        <MosaicoSalida
          key={s.id}
          href={ruta(`/ofertas/${s.oferta.id}`)}
          titulo={s.oferta.titulo}
          lugar={s.oferta.lugarNombre}
          fotoUrl={s.oferta.fotoUrl}
          inicio={s.oferta.inicio}
          zonaHoraria={s.oferta.zonaHoraria}
          detalle={s.estado === "PENDIENTE" ? t.pendiente : undefined}
          insignia={s.estado === "PENDIENTE" && <InsigniaMosaico icono={<Hourglass aria-hidden />} largo={t.pendiente} />}
        />
      ))}
    </RejillaMosaicos>
  );
}
