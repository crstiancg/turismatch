"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useComun, useRuta } from "@/components/app/contexto";
import { MarcoPasos, enfocarPaso } from "@/components/app/marco-pasos";
import { Protegido } from "@/components/app/protegido";
import { Boton } from "@/components/ui/boton";
import { Cargando, ErrorCarga } from "@/components/ui/estados";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { mensajeDeError } from "@/lib/api/errores";
import { interpolar } from "@/lib/formato";
import { destinoSeguro } from "@/lib/formularios";
import { useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";
import { useGuardarGustos, useMisGustos } from "../use-gustos";
import { PasoGustos } from "./paso-gustos";
import { PasoListo } from "./paso-listo";
import { PasoOrigen, type Origen } from "./paso-origen";

type Textos = Diccionario["bienvenida"];
const PASOS = 3;
const MINIMO_GUSTOS = 3;

/**
 * Las preguntas de bienvenida (ADR-0016): de dónde es y qué le gusta, en pasos cortos y a pantalla completa.
 * Con eso se arma el inicio "Para ti". También sirve para cambiar los gustos después (llega con ellos ya marcados).
 */
export function Bienvenida({ textos }: { textos: Textos }) {
  return (
    <Protegido>
      <Cargar textos={textos} />
    </Protegido>
  );
}

function Cargar({ textos }: { textos: Textos }) {
  const comun = useComun();
  const gustos = useMisGustos();
  if (gustos.isPending) return <Cargando texto={comun.cargando} className="min-h-dvh" />;
  if (gustos.isError) return <ErrorCarga mensaje={mensajeDeError(gustos.error, comun.errorGenerico)} reintentar={() => gustos.refetch()} textoReintentar={comun.reintentar} />;
  return <Flujo inicial={gustos.data} textos={textos} />;
}

function Flujo({ inicial, textos }: { inicial: Esquemas["Gustos"]; textos: Textos }) {
  const comun = useComun();
  const ruta = useRuta();
  const router = useRouter();
  const pedido = useSearchParams().get("volver");
  const volver = destinoSeguro(pedido, ruta("/inicio"));
  const nombre = useSesion((s) => s.cuenta?.nombre.split(/\s+/)[0] ?? "");
  const guardar = useGuardarGustos();
  const [paso, setPaso] = useState(0);
  const [origen, setOrigen] = useState<Origen>({
    deAqui: inicial.pais ? inicial.pais === "PE" : true,
    region: inicial.region ?? "",
    pais: inicial.pais && inicial.pais !== "PE" ? inicial.pais : "",
  });
  const [intereses, setIntereses] = useState(inicial.intereses);
  const [error, setError] = useState<string>();

  useEffect(enfocarPaso, [paso]);

  function siguiente() {
    if (paso === 0) {
      const falta = origen.deAqui ? !origen.region && textos.origen.faltaRegion : !origen.pais && textos.origen.faltaPais;
      setError(falta || undefined);
      if (!falta) setPaso(1);
      return;
    }
    if (intereses.length < MINIMO_GUSTOS) return setError(textos.gustos.subtitulo);
    setError(undefined);
    guardar.mutate(
      { pais: origen.deAqui ? "PE" : origen.pais, region: origen.deAqui ? origen.region : undefined, intereses },
      { onSuccess: () => setPaso(2), onError: (e) => toast.error(mensajeDeError(e, comun.errorGenerico)) },
    );
  }

  function cambiarIntereses(nuevos: string[]) {
    setIntereses(nuevos);
    if (nuevos.length >= MINIMO_GUSTOS) setError(undefined);
  }

  return (
    <MarcoPasos
      paso={paso < 2 ? paso : undefined}
      total={PASOS}
      textoPaso={textos.paso}
      // Abierta para cambiar los gustos (llega con ?volver), se puede dejar sin guardar; al registrarse, no.
      salida={pedido && paso < 2 ? { href: volver, etiqueta: textos.salir } : undefined}
      pie={
        paso < 2 && (
          <>
            {paso > 0 && (
              <Boton variante="suave" tamano="lg" onClick={() => setPaso(paso - 1)}>
                {textos.atras}
              </Boton>
            )}
            {paso === 1 && (
              <p className={cn("ml-auto text-sm font-bold tabular-nums", intereses.length >= MINIMO_GUSTOS ? "text-musgo-400" : "text-tinta-suave")}>
                {intereses.length >= MINIMO_GUSTOS
                  ? interpolar(textos.gustos.listas, { n: intereses.length })
                  : interpolar(textos.gustos.llevas, { n: intereses.length })}
              </p>
            )}
            <Boton variante="marca" tamano="xl" onClick={siguiente} cargando={guardar.isPending} className={cn(paso !== 1 && "ml-auto")}>
              {textos.siguiente}
            </Boton>
          </>
        )
      }
    >
      {paso === 0 && <PasoOrigen valor={origen} alCambiar={setOrigen} error={error} textos={textos.origen} />}
      {paso === 1 && <PasoGustos valor={intereses} alCambiar={cambiarIntereses} error={error} textos={textos.gustos} />}
      {paso === 2 && <PasoListo nombre={nombre} intereses={intereses} alEntrar={() => router.replace(volver)} textos={textos} />}
    </MarcoPasos>
  );
}
