"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useComun, useRuta } from "@/components/app/contexto";
import { Protegido } from "@/components/app/protegido";
import { Avatar } from "@/components/ui/avatar";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo, ariaCampo } from "@/components/ui/campo";
import { Desplegable } from "@/components/ui/desplegable";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import { opcionesDeLugar } from "@/features/lugares/opciones-lugar";
import { useLugaresDelMapa } from "@/features/lugares/use-lugares";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { interpolar } from "@/lib/formato";
import { MAXIMO_IMAGEN_BYTES, reducirImagen } from "@/lib/imagen";
import { useSesion } from "@/lib/sesion/almacen";
import { ElegirFotos, useFotosElegidas, type FotoElegida } from "./elegir-fotos";
import { MAXIMO_TEXTO, useCrearPublicacion } from "./use-publicaciones";

type Textos = Diccionario["publicaciones"]["formulario"];

/** El servidor acepta 25 MB por envío: se deja margen para el resto del formulario. */
const MAXIMO_ENVIO_BYTES = 24 * 1024 * 1024;

/**
 * Las fotos se achican (lado máximo de 2000 px) y siempre se redibujan: así se les quita la ubicación GPS antes de
 * publicarlas. Devuelve las listas para enviar, o el motivo por el que no se puede.
 */
async function prepararFotos(fotos: readonly FotoElegida[], textos: Textos): Promise<File[] | string> {
  const listas = await Promise.all(fotos.map((f) => reducirImagen(f.archivo, 2000, 0.85, true)));
  const pesada = listas.find((f) => f.size > MAXIMO_IMAGEN_BYTES);
  if (pesada) return interpolar(textos.muyPesada, { nombre: pesada.name });
  if (listas.reduce((total, f) => total + f.size, 0) > MAXIMO_ENVIO_BYTES) return textos.demasiadoPeso;
  return listas;
}

function Formulario({ textos }: { textos: Textos }) {
  const comun = useComun();
  const ruta = useRuta();
  const router = useRouter();
  const cuenta = useSesion((s) => s.cuenta);
  const lugares = useLugaresDelMapa();
  const crear = useCrearPublicacion();
  const elegidas = useFotosElegidas(textos);
  const [texto, setTexto] = useState("");
  const [lugarId, setLugarId] = useState("");
  const [preparando, setPreparando] = useState(false);
  const [errorFotos, setErrorFotos] = useState<string>();
  const [error, setError] = useState<string>();
  const ocupado = preparando || crear.isPending;

  const publicar = async (e: FormEvent) => {
    e.preventDefault();
    setError(undefined);
    if (elegidas.fotos.length === 0) {
      setErrorFotos(textos.faltanFotos);
      return;
    }
    setErrorFotos(undefined);
    setPreparando(true);
    const fotos = await prepararFotos(elegidas.fotos, textos).finally(() => setPreparando(false));
    if (typeof fotos === "string") {
      setErrorFotos(fotos);
      return;
    }
    crear.mutate(
      { fotos, texto: texto.trim() || undefined, lugarId: lugarId || undefined },
      {
        onSuccess: (p) => {
          toast.success(textos.publicada);
          // Al perfil, con la publicación nueva abierta.
          router.push(`${ruta(`/anfitriones/${p.anfitrion.id}`)}?p=${p.id}`);
        },
        onError: (err) => setError(mensajeDeError(err, comun.errorGenerico)),
      },
    );
  };

  return (
    <form onSubmit={publicar} noValidate className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
      <ElegirFotos
        {...elegidas}
        agregar={(archivos) => {
          setErrorFotos(undefined);
          elegidas.agregar(archivos);
        }}
        textos={textos}
        error={errorFotos}
        deshabilitado={ocupado}
      />

      <div className="flex flex-col gap-5 lg:sticky lg:top-8">
        {cuenta && (
          <div className="flex items-center gap-3">
            <Avatar nombre={cuenta.nombre} fotoUrl={cuenta.fotoUrl} tamano="sm" />
            <span className="font-semibold">{cuenta.nombre}</span>
          </div>
        )}
        <Campo id="publicacion-texto" etiqueta={textos.texto} ayuda={`${texto.length}/${MAXIMO_TEXTO}`}>
          <AreaTexto
            {...ariaCampo("publicacion-texto")}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={MAXIMO_TEXTO}
            rows={7}
            placeholder={textos.textoPlaceholder}
            disabled={ocupado}
          />
        </Campo>
        <Campo id="publicacion-lugar" etiqueta={textos.lugar} ayuda={textos.lugarAyuda}>
          <Desplegable
            {...ariaCampo("publicacion-lugar")}
            valor={lugarId}
            alCambiar={setLugarId}
            opciones={opcionesDeLugar(lugares.data, { vacio: textos.sinLugar })}
            placeholder={textos.sinLugar}
            etiqueta={textos.lugar}
            buscar={textos.buscarLugar}
            sinResultados={textos.sinLugares}
            disabled={ocupado}
          />
        </Campo>
        {error && (
          <p role="alert" className="rounded-2xl bg-error/10 px-4 py-3 text-sm text-error">
            {error}
          </p>
        )}
        <Boton type="submit" tamano="lg" ancho="completo" cargando={ocupado}>
          {preparando ? textos.preparando : textos.publicar}
        </Boton>
      </div>
    </form>
  );
}

export function NuevaPublicacion({ textos }: { textos: Textos }) {
  return (
    <Protegido rol="ANFITRION">
      <div className="mx-auto max-w-5xl">
        <TituloPagina titulo={textos.titulo} subtitulo={textos.subtitulo} />
        <Formulario textos={textos} />
      </div>
    </Protegido>
  );
}
