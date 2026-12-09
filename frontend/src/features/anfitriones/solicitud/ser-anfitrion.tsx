"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useComun, useRuta } from "@/components/app/contexto";
import { MarcoPasos, enfocarPaso } from "@/components/app/marco-pasos";
import { Protegido } from "@/components/app/protegido";
import { Boton } from "@/components/ui/boton";
import { Cargando, ErrorCarga } from "@/components/ui/estados";
import type { Diccionario } from "@/i18n/diccionarios";
import { ErrorApi, mensajeDeError } from "@/lib/api/errores";
import { interpolar } from "@/lib/formato";
import { reducirImagen } from "@/lib/imagen";
import { cn } from "@/lib/utils";
import { useEnviarVerificacion, useMiSolicitudVerificacion } from "../use-anfitriones";
import {
  MAXIMO_CATEGORIAS,
  limpiarDocumento,
  primerPasoConError,
  validarDatos,
  validarFotos,
  validarPresentacion,
  validarSalidas,
  type DatosPersonales,
  type Fotos,
  type MotivoError,
  type Presentacion,
  type SobreSalidas,
} from "./datos-solicitud";
import { EstadoSolicitud } from "./estado-solicitud";
import { PasoDatos } from "./paso-datos";
import { PasoFotos } from "./paso-fotos";
import { PasoPresentacion } from "./paso-presentacion";
import { PasoSalidas } from "./paso-salidas";

type Textos = Diccionario["anfitriones"]["solicitud"];
const PASOS = 4;
const ULTIMO = PASOS - 1;

/**
 * "Quiero ser anfitrión", a pantalla completa como la bienvenida: quién es (privado), qué salidas arma, cómo se
 * presenta (público) y las fotos que lo verifican. Si ya envió una solicitud, muestra en qué va.
 */
export function SerAnfitrion({ textos, textoVerificado }: { textos: Textos; textoVerificado: string }) {
  return (
    <Protegido>
      <Cargar textos={textos} textoVerificado={textoVerificado} />
    </Protegido>
  );
}

function Cargar({ textos, textoVerificado }: { textos: Textos; textoVerificado: string }) {
  const comun = useComun();
  const solicitud = useMiSolicitudVerificacion();
  const [reintentar, setReintentar] = useState(false);
  const [recienEnviada, setRecienEnviada] = useState(false);

  if (solicitud.isPending) return <Cargando texto={comun.cargando} className="min-h-dvh" />;
  if (solicitud.isError) return <ErrorCarga mensaje={mensajeDeError(solicitud.error, comun.errorGenerico)} reintentar={() => solicitud.refetch()} textoReintentar={comun.reintentar} />;

  const s = solicitud.data;
  if (s && (s.estado !== "RECHAZADA" || !reintentar)) {
    return <EstadoSolicitud solicitud={s} recienEnviada={recienEnviada} alReintentar={() => setReintentar(true)} textos={textos} />;
  }
  return <Flujo textos={textos} textoVerificado={textoVerificado} alEnviar={() => setRecienEnviada(true)} />;
}

function Flujo({ textos, textoVerificado, alEnviar }: { textos: Textos; textoVerificado: string; alEnviar: () => void }) {
  const comun = useComun();
  const ruta = useRuta();
  const enviar = useEnviarVerificacion();
  const [paso, setPaso] = useState(0);
  const [datos, setDatos] = useState<DatosPersonales>({ nombres: "", apellidos: "", tipoDocumento: "DNI", numeroDocumento: "", fechaNacimiento: "", celular: "", region: "", ciudad: "" });
  const [salidas, setSalidas] = useState<SobreSalidas>({ categorias: [], motivo: "" });
  const [presentacion, setPresentacion] = useState<Presentacion>({ presentacion: "", idiomas: ["es"] });
  const [fotos, setFotos] = useState<Fotos>({ dni: null, selfie: null });
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [preparando, setPreparando] = useState(false);

  useEffect(enfocarPaso, [paso]);

  const faltan: Record<string, string> = textos.faltan;
  const traducir = (e: Partial<Record<string, MotivoError>>): Record<string, string> =>
    Object.fromEntries(
      Object.entries(e).flatMap(([campo, motivo]) => (motivo ? [[campo, (motivo === "falta" && faltan[campo]) || textos.errores[motivo]]] : [])),
    );

  /** Al cambiar un campo se borra su error: el resto sigue a la vista hasta el próximo intento. */
  function cambiar<T extends object>(poner: (v: T) => void, antes: T) {
    return (despues: T) => {
      poner(despues);
      setErrores((e) => {
        const quedan = { ...e };
        for (const k in despues) if (despues[k] !== antes[k]) delete quedan[k];
        return quedan;
      });
    };
  }

  /** Revisa un campo de los datos al dejarlo. Vacío no se marca todavía: eso lo dice "Siguiente". */
  function revisarCampo(campo: keyof DatosPersonales) {
    if (!datos[campo].trim()) return;
    const motivo = traducir(validarDatos(datos, new Date()))[campo];
    setErrores((e) => {
      const quedan = { ...e };
      if (motivo) quedan[campo] = motivo;
      else delete quedan[campo];
      return quedan;
    });
  }

  function erroresDelPaso() {
    if (paso === 0) return traducir(validarDatos(datos, new Date()));
    if (paso === 1) return traducir(validarSalidas(salidas));
    if (paso === 2) return traducir(validarPresentacion(presentacion));
    return traducir(validarFotos(fotos));
  }

  function siguiente() {
    const e = erroresDelPaso();
    setErrores(e);
    if (Object.keys(e).length > 0) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')?.focus());
      return;
    }
    if (paso < ULTIMO) setPaso(paso + 1);
    else void enviarTodo();
  }

  async function enviarTodo() {
    if (!fotos.dni || !fotos.selfie) return;
    setPreparando(true);
    try {
      const [dni, selfie] = await Promise.all([reducirImagen(fotos.dni), reducirImagen(fotos.selfie)]);
      enviar.mutate(
        {
          ...datos,
          nombres: datos.nombres.trim(),
          apellidos: datos.apellidos.trim(),
          numeroDocumento: limpiarDocumento(datos.numeroDocumento),
          celular: datos.celular.trim(),
          ciudad: datos.ciudad.trim(),
          categorias: salidas.categorias,
          motivo: salidas.motivo.trim(),
          presentacion: presentacion.presentacion.trim(),
          idiomas: presentacion.idiomas,
          dni,
          selfie,
        },
        { onSuccess: alEnviar, onError: alFallar },
      );
    } catch (e) {
      toast.error(mensajeDeError(e, comun.errorGenerico));
    } finally {
      setPreparando(false);
    }
  }

  /** Si el backend rechaza un campo, vuelve al paso donde está; si el documento ya verifica otra cuenta, al primero. */
  function alFallar(err: Error) {
    if (err instanceof ErrorApi && Object.keys(err.campos).length > 0) {
      setErrores({ ...err.campos });
      setPaso(primerPasoConError(Object.keys(err.campos)) ?? paso);
    } else if (err instanceof ErrorApi && err.status === 409) {
      setErrores({ numeroDocumento: err.message });
      setPaso(0);
    } else {
      toast.error(mensajeDeError(err, comun.errorGenerico));
    }
  }

  function atras() {
    setErrores({});
    setPaso(paso - 1);
  }

  const n = salidas.categorias.length;
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        siguiente();
      }}
    >
      <MarcoPasos
        paso={paso}
        total={PASOS}
        textoPaso={textos.paso}
        salida={{ href: ruta("/anfitrion"), etiqueta: textos.salir }}
        pie={
          <>
            {paso > 0 && (
              <Boton variante="suave" tamano="lg" onClick={atras}>
                {textos.atras}
              </Boton>
            )}
            {paso === 1 && (
              <p className={cn("ml-auto text-sm font-bold tabular-nums", n > 0 ? "text-musgo-400" : "text-tinta-suave", n === MAXIMO_CATEGORIAS && "text-inti-400")}>
                {interpolar(textos.salidas.llevas, { n })}
              </p>
            )}
            <Boton type="submit" variante="marca" tamano="xl" cargando={preparando || enviar.isPending} className={cn(paso !== 1 && "ml-auto")}>
              {paso === ULTIMO ? textos.enviar : textos.siguiente}
            </Boton>
          </>
        }
      >
        {paso === 0 && <PasoDatos valor={datos} alCambiar={cambiar(setDatos, datos)} alSalir={revisarCampo} errores={errores} textos={textos.datos} />}
        {paso === 1 && <PasoSalidas valor={salidas} alCambiar={cambiar(setSalidas, salidas)} errores={errores} textos={textos} />}
        {paso === 2 && (
          <PasoPresentacion
            valor={presentacion}
            alCambiar={cambiar(setPresentacion, presentacion)}
            categorias={salidas.categorias}
            errores={errores}
            textos={textos}
            textoVerificado={textoVerificado}
          />
        )}
        {paso === 3 && <PasoFotos valor={fotos} alCambiar={cambiar(setFotos, fotos)} errores={errores} textos={textos.fotos} />}
      </MarcoPasos>
    </form>
  );
}
