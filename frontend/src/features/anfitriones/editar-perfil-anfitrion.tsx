"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { useComun } from "@/components/app/contexto";
import { ElegirIdiomas } from "@/components/app/elegir-idiomas";
import { Protegido } from "@/components/app/protegido";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo, Entrada } from "@/components/ui/campo";
import { Cargando, ErrorCarga } from "@/components/ui/estados";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import { useLugaresDelMapa } from "@/features/lugares/use-lugares";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { ErrorApi, mensajeDeError } from "@/lib/api/errores";
import { interpolar } from "@/lib/formato";
import { useGuardarPerfilAnfitrion, useMiPerfilAnfitrion } from "./use-anfitriones";

type Textos = Diccionario["anfitriones"]["editar"];
const MAX_ESPECIALIDADES = 6;
const MAX_LUGARES = 20;

function Formulario({ perfil, textos }: { perfil: Esquemas["AnfitrionPublico"]; textos: Textos }) {
  const comun = useComun();
  const lugares = useLugaresDelMapa();
  const guardar = useGuardarPerfilAnfitrion();
  const [presentacion, setPresentacion] = useState(perfil.presentacion);
  const [idiomas, setIdiomas] = useState(perfil.idiomas);
  const [especialidades, setEspecialidades] = useState(perfil.especialidades);
  const [nueva, setNueva] = useState("");
  const [lugarIds, setLugarIds] = useState(perfil.lugares.map((l) => l.id));
  const [errores, setErrores] = useState<Record<string, string>>({});

  const agregar = () => {
    const e = nueva.trim().slice(0, 30);
    if (e && !especialidades.includes(e) && especialidades.length < MAX_ESPECIALIDADES) setEspecialidades([...especialidades, e]);
    setNueva("");
  };
  const alternarLugar = (id: string) =>
    setLugarIds(lugarIds.includes(id) ? lugarIds.filter((x) => x !== id) : lugarIds.length < MAX_LUGARES ? [...lugarIds, id] : lugarIds);

  const enviar = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (presentacion.trim().length < 30) e.presentacion = textos.presentacionCorta;
    if (idiomas.length === 0) e.idiomas = textos.faltaIdioma;
    setErrores(e);
    if (Object.keys(e).length > 0) return;
    guardar.mutate(
      { presentacion: presentacion.trim(), idiomas, especialidades, lugarIds },
      {
        onSuccess: () => toast.success(textos.guardado),
        onError: (err) => {
          if (err instanceof ErrorApi && Object.keys(err.campos).length > 0) setErrores({ ...err.campos });
          else toast.error(mensajeDeError(err, comun.errorGenerico));
        },
      },
    );
  };

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-8">
      <Campo id="presentacion" etiqueta={textos.presentacion} ayuda={textos.presentacionAyuda} error={errores.presentacion}>
        <AreaTexto id="presentacion" maxLength={1000} value={presentacion} onChange={(e) => setPresentacion(e.target.value)} className="min-h-40" />
      </Campo>
      <ElegirIdiomas leyenda={textos.idiomas} valor={idiomas} alCambiar={setIdiomas} error={errores.idiomas} />
      <div>
        <Campo id="especialidad" etiqueta={textos.especialidades} ayuda={interpolar(textos.especialidadesAyuda, { max: MAX_ESPECIALIDADES })}>
          <div className="flex gap-2">
            <Entrada
              id="especialidad"
              value={nueva}
              maxLength={30}
              onChange={(e) => setNueva(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  agregar();
                }
              }}
              disabled={especialidades.length >= MAX_ESPECIALIDADES}
            />
            <Boton variante="secundario" onClick={agregar} disabled={!nueva.trim() || especialidades.length >= MAX_ESPECIALIDADES}>
              {textos.agregar}
            </Boton>
          </div>
        </Campo>
        {especialidades.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {especialidades.map((e) => (
              <li key={e} className="inline-flex items-center gap-1 rounded-full bg-acento-100 py-1 pr-1 pl-3 text-sm text-acento-600 dark:bg-acento-500/20 dark:text-acento-100">
                {e}
                <button type="button" onClick={() => setEspecialidades(especialidades.filter((x) => x !== e))} aria-label={interpolar(textos.quitar, { nombre: e })} className="rounded-full p-1 hover:bg-black/10">
                  <X aria-hidden className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <fieldset>
        <legend className="text-sm font-medium">{textos.lugares}</legend>
        <p className="mt-1 mb-3 text-sm text-tinta-suave">{interpolar(textos.lugaresAyuda, { max: MAX_LUGARES })}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {(lugares.data ?? []).map((l) => (
            <label key={l.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-linea px-4 has-checked:border-lago-500">
              <input type="checkbox" checked={lugarIds.includes(l.id)} onChange={() => alternarLugar(l.id)} className="accent-lago-500" />
              <span>
                {l.nombre} <span className="text-sm text-tinta-suave">· {l.ciudad}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <Boton type="submit" tamano="lg" className="self-start" cargando={guardar.isPending}>
        {comun.guardarCambios}
      </Boton>
    </form>
  );
}

function Contenido({ textos }: { textos: Textos }) {
  const comun = useComun();
  const perfil = useMiPerfilAnfitrion();
  if (perfil.isPending) return <Cargando texto={comun.cargando} />;
  if (perfil.isError) return <ErrorCarga mensaje={mensajeDeError(perfil.error, comun.errorGenerico)} reintentar={() => perfil.refetch()} textoReintentar={comun.reintentar} />;
  return (
    <div className="mx-auto max-w-3xl">
      <TituloPagina titulo={textos.titulo} subtitulo={textos.subtitulo} />
      <Formulario perfil={perfil.data} textos={textos} />
    </div>
  );
}

export function EditarPerfilAnfitrion({ textos }: { textos: Textos }) {
  return (
    <Protegido rol="ANFITRION">
      <Contenido textos={textos} />
    </Protegido>
  );
}
