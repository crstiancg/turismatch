"use client";

import Link from "next/link";
import { useComun, useRuta } from "@/components/app/contexto";
import { Protegido } from "@/components/app/protegido";
import { ErrorCarga, Esqueleto, Vacio } from "@/components/ui/estados";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { useFiltrosUrl } from "@/lib/use-filtros-url";
import { cn } from "@/lib/utils";
import { Conversacion } from "./conversacion";
import { ListaConversaciones } from "./lista-conversaciones";
import { useBandeja } from "./use-chat";

type Textos = Diccionario["chat"];

function Contenido({ textos, textosReportes }: { textos: Textos; textosReportes: Diccionario["reportes"] }) {
  const comun = useComun();
  const ruta = useRuta();
  const filtros = useFiltrosUrl();
  const activa = filtros.leer("c");
  const bandeja = useBandeja();

  if (bandeja.isPending) return <Esqueleto className="h-96" />;
  if (bandeja.isError) return <ErrorCarga mensaje={mensajeDeError(bandeja.error, comun.errorGenerico)} reintentar={() => bandeja.refetch()} textoReintentar={comun.reintentar} />;
  const conversaciones = bandeja.data.content;
  if (conversaciones.length === 0) {
    return (
      <Vacio
        titulo={textos.vacio}
        texto={textos.vacioAyuda}
        accion={
          <Link href={ruta("/ofertas")} className="font-medium text-lago-600 dark:text-lago-100">
            {textos.explorar}
          </Link>
        }
      />
    );
  }
  const abierta = conversaciones.find((c) => c.id === activa) ?? null;

  return (
    <div className="grid h-[calc(100dvh-12rem)] min-h-96 overflow-hidden rounded-3xl border border-linea md:h-[calc(100dvh-10rem)] md:grid-cols-[20rem_1fr]">
      <div className={cn("overflow-y-auto border-linea p-2 md:block md:border-r", abierta && "hidden")}>
        <h2 className="sr-only">{textos.conversaciones}</h2>
        <ListaConversaciones conversaciones={conversaciones} activa={activa} alAbrir={(id) => filtros.cambiar({ c: id })} textos={textos} />
      </div>
      <div className={cn("min-h-0", !abierta && "hidden md:block")}>
        {abierta ? (
          <Conversacion key={abierta.id} c={abierta} alVolver={() => filtros.cambiar({ c: null })} textos={textos} textosReportes={textosReportes} />
        ) : (
          <div className="flex h-full items-center justify-center p-8 text-center text-tinta-suave">{textos.elige}</div>
        )}
      </div>
    </div>
  );
}

export function Mensajes(props: { textos: Textos; textosReportes: Diccionario["reportes"] }) {
  return (
    <Protegido>
      <Contenido {...props} />
    </Protegido>
  );
}
