"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { BotonVolver } from "@/components/app/boton-volver";
import { useComun, useRuta } from "@/components/app/contexto";
import { Mapa } from "@/components/mapa/mapa";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo, Entrada, Selector, ariaCampo } from "@/components/ui/campo";
import { Chip } from "@/components/ui/chip";
import { Dialogo } from "@/components/ui/dialogo";
import { Cargando, ErrorCarga } from "@/components/ui/estados";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import { Icono } from "@/components/ui/iconos";
import { CATEGORIAS } from "@/features/lugares/categorias";
import { useRegiones } from "@/features/lugares/use-lugares";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { mensajeDeError } from "@/lib/api/errores";
import { mostrarErrorDeEnvio } from "@/lib/formularios";
import { MAXIMO_IMAGEN_BYTES, TIPOS_IMAGEN, reducirImagen } from "@/lib/imagen";
import { useParametro } from "@/lib/use-parametro";
import { useAccionesLugar, useLugarAdmin } from "./use-admin";

type Textos = Diccionario["admin"]["lugares"];
type Categorias = Diccionario["lugares"]["categorias"];

const opcional = (max: number) => z.string().max(max);
const esquema = (t: Textos["editor"]) =>
  z.object({
    ciudadId: z.string().min(1, t.errores.ciudad),
    nombre: z.string().trim().min(1, t.errores.nombre).max(120),
    resumen: z.string().trim().min(1, t.errores.resumen).max(200, t.errores.resumen),
    descripcion: z.string().trim().min(1, t.errores.descripcion).max(5000),
    categoria: z.enum(CATEGORIAS, t.errores.categoria),
    latitud: z.number(t.errores.punto).min(-90).max(90),
    longitud: z.number(t.errores.punto).min(-180).max(180),
    altitudM: z.string().regex(/^-?\d*$/, t.errores.altitud),
    comoLlegar: opcional(1000),
    clima: opcional(500),
    consejos: opcional(1000),
  });
type Valores = z.infer<ReturnType<typeof esquema>>;

const valoresDe = (l?: Esquemas["LugarDetalle"]): Partial<Valores> =>
  l
    ? {
        ciudadId: l.ciudadId, nombre: l.nombre, resumen: l.resumen, descripcion: l.descripcion, categoria: l.categoria,
        latitud: l.latitud, longitud: l.longitud, altitudM: l.altitudM == null ? "" : String(l.altitudM),
        comoLlegar: l.comoLlegar ?? "", clima: l.clima ?? "", consejos: l.consejos ?? "",
      }
    : { ciudadId: "", nombre: "", resumen: "", descripcion: "", altitudM: "", comoLlegar: "", clima: "", consejos: "" };

function Formulario({ lugar, textos, categorias }: { lugar?: Esquemas["LugarDetalle"]; textos: Textos; categorias: Categorias }) {
  const comun = useComun();
  const ruta = useRuta();
  const router = useRouter();
  const regiones = useRegiones();
  const { guardar } = useAccionesLugar();
  const t = textos.editor;
  const form = useForm<Valores>({ resolver: zodResolver(esquema(t)), defaultValues: valoresDe(lugar) });
  const { errors, isDirty } = form.formState;
  const [lat, lng] = useWatch({ control: form.control, name: ["latitud", "longitud"] });
  const punto = typeof lat === "number" && typeof lng === "number" ? { latitud: lat, longitud: lng } : null;

  const enviar = form.handleSubmit((v) => {
    const texto = (s: string) => s.trim() || undefined;
    guardar.mutate(
      {
        id: lugar?.id,
        body: {
          ciudadId: v.ciudadId, nombre: v.nombre, resumen: v.resumen, descripcion: v.descripcion, categoria: v.categoria,
          latitud: v.latitud, longitud: v.longitud, altitudM: v.altitudM === "" ? undefined : Number(v.altitudM),
          comoLlegar: texto(v.comoLlegar), clima: texto(v.clima), consejos: texto(v.consejos),
        },
      },
      {
        onSuccess: (l) => {
          toast.success(lugar ? t.guardado : t.creado);
          if (lugar) form.reset(valoresDe(l));
          else router.replace(ruta(`/admin/lugares/${l.id}`));
        },
        onError: (e) => mostrarErrorDeEnvio(e, form.setError, ["ciudadId", "nombre", "resumen", "descripcion", "categoria", "latitud", "longitud", "altitudM", "comoLlegar", "clima", "consejos"], comun.errorGenerico),
      },
    );
  });

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Campo id="nombre" etiqueta={t.nombre} error={errors.nombre?.message}>
          <Entrada maxLength={120} {...ariaCampo("nombre", errors.nombre?.message)} {...form.register("nombre")} />
        </Campo>
        <Campo id="categoria" etiqueta={t.categoria} error={errors.categoria?.message}>
          <Selector {...ariaCampo("categoria", errors.categoria?.message)} {...form.register("categoria")}>
            <option value="">{t.elige}</option>
            {CATEGORIAS.map((c) => (
              <option key={c} value={c}>
                {categorias[c]}
              </option>
            ))}
          </Selector>
        </Campo>
        <Campo id="ciudad" etiqueta={t.ciudad} error={errors.ciudadId?.message}>
          <Selector {...ariaCampo("ciudad", errors.ciudadId?.message)} {...form.register("ciudadId")}>
            <option value="">{t.elige}</option>
            {(regiones.data ?? []).map((r) => (
              <optgroup key={r.id} label={r.nombre}>
                {r.ciudades.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </optgroup>
            ))}
          </Selector>
        </Campo>
        <Campo id="altitud" etiqueta={t.altitud} error={errors.altitudM?.message}>
          <Entrada inputMode="numeric" {...ariaCampo("altitud", errors.altitudM?.message)} {...form.register("altitudM")} />
        </Campo>
      </div>
      <Campo id="resumen" etiqueta={t.resumen} ayuda={t.resumenAyuda} error={errors.resumen?.message}>
        <Entrada maxLength={200} {...ariaCampo("resumen", errors.resumen?.message)} {...form.register("resumen")} />
      </Campo>
      <Campo id="descripcion" etiqueta={t.descripcion} error={errors.descripcion?.message}>
        <AreaTexto maxLength={5000} className="min-h-40" {...ariaCampo("descripcion", errors.descripcion?.message)} {...form.register("descripcion")} />
      </Campo>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">{t.ubicacion}</p>
        <p className="text-sm text-tinta-suave">{t.ubicacionAyuda}</p>
        <Mapa
          etiqueta={t.ubicacion}
          seleccionado={punto}
          centro={lugar ? { latitud: lugar.latitud, longitud: lugar.longitud } : undefined}
          zoom={lugar ? 11 : 8}
          alElegir={(c) => {
            const redondear = (n: number) => Math.round(n * 1e6) / 1e6;
            form.setValue("latitud", redondear(c.latitud), { shouldDirty: true, shouldValidate: true });
            form.setValue("longitud", redondear(c.longitud), { shouldDirty: true, shouldValidate: true });
          }}
        />
        <p className="text-sm text-tinta-suave tabular-nums">{punto ? `${punto.latitud}, ${punto.longitud}` : t.sinPunto}</p>
        {(errors.latitud || errors.longitud) && <p className="text-sm text-error">{t.errores.punto}</p>}
      </div>
      <Campo id="comoLlegar" etiqueta={t.comoLlegar}>
        <AreaTexto maxLength={1000} {...ariaCampo("comoLlegar")} {...form.register("comoLlegar")} />
      </Campo>
      <div className="grid gap-6 sm:grid-cols-2">
        <Campo id="clima" etiqueta={t.clima}>
          <AreaTexto maxLength={500} {...ariaCampo("clima")} {...form.register("clima")} />
        </Campo>
        <Campo id="consejos" etiqueta={t.consejos}>
          <AreaTexto maxLength={1000} {...ariaCampo("consejos")} {...form.register("consejos")} />
        </Campo>
      </div>
      <Boton type="submit" tamano="lg" className="self-start" cargando={guardar.isPending} disabled={Boolean(lugar) && !isDirty}>
        {lugar ? comun.guardarCambios : t.crear}
      </Boton>
    </form>
  );
}

function Fotos({ lugar, textos }: { lugar: Esquemas["LugarDetalle"]; textos: Textos["editor"] }) {
  const comun = useComun();
  const { agregarFoto, quitarFoto, ordenarFotos } = useAccionesLugar();
  const archivo = useRef<HTMLInputElement>(null);
  const [credito, setCredito] = useState("");
  const alError = (e: unknown) => toast.error(mensajeDeError(e, comun.errorGenerico));
  const mover = (i: number, delta: number) => {
    const ids = lugar.fotos.map((f) => f.id);
    const j = i + delta;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    ordenarFotos.mutate({ id: lugar.id, fotoIds: ids }, { onError: alError });
  };
  const alElegir = async (f: File | undefined) => {
    if (!f) return;
    const foto = await reducirImagen(f, 2400);
    if (foto.size > MAXIMO_IMAGEN_BYTES) return void toast.error(textos.fotoMuyGrande);
    agregarFoto.mutate({ id: lugar.id, foto, credito: credito.trim() || undefined }, { onSuccess: () => setCredito(""), onError: alError });
  };

  return (
    <section aria-labelledby="lugar-fotos" className="rounded-3xl border border-linea p-6">
      <h2 id="lugar-fotos" className="text-lg font-semibold">
        {textos.fotos}
      </h2>
      <p className="mt-1 mb-4 text-sm text-tinta-suave">{textos.fotosAyuda}</p>
      {lugar.fotos.length > 0 && (
        <ol className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {lugar.fotos.map((f, i) => (
            <li key={f.id} className="flex flex-col gap-2">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Image src={f.url} alt={f.credito ?? lugar.nombre} fill sizes="240px" className="object-cover" />
                {i === 0 && <Chip tono="lago" className="absolute top-2 left-2">{textos.portada}</Chip>}
              </div>
              <div className="flex items-center gap-1">
                <span className="flex-1 truncate text-xs text-tinta-suave">{f.credito}</span>
                <button type="button" aria-label={textos.subir} disabled={i === 0} onClick={() => mover(i, -1)} className="rounded-lg p-2 disabled:opacity-30">
                  <ArrowUp aria-hidden className="size-4" />
                </button>
                <button type="button" aria-label={textos.bajar} disabled={i === lugar.fotos.length - 1} onClick={() => mover(i, 1)} className="rounded-lg p-2 disabled:opacity-30">
                  <ArrowDown aria-hidden className="size-4" />
                </button>
                <button type="button" aria-label={textos.quitarFoto} onClick={() => quitarFoto.mutate({ id: lugar.id, fotoId: f.id }, { onError: alError })} className="rounded-lg p-2 text-error">
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Campo id="credito" etiqueta={textos.credito} ayuda={textos.creditoAyuda} className="flex-1">
          <Entrada id="credito" maxLength={120} value={credito} onChange={(e) => setCredito(e.target.value)} />
        </Campo>
        <Boton variante="secundario" cargando={agregarFoto.isPending} onClick={() => archivo.current?.click()}>
          <Icono nombre="nuevaFoto" aria-hidden className="size-4" />
          {textos.agregarFoto}
        </Boton>
        <input ref={archivo} type="file" accept={TIPOS_IMAGEN} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => void alElegir(e.target.files?.[0])} />
      </div>
    </section>
  );
}

function Acciones({ lugar, textos }: { lugar: Esquemas["LugarDetalle"]; textos: Textos }) {
  const comun = useComun();
  const ruta = useRuta();
  const router = useRouter();
  const { publicar, eliminar } = useAccionesLugar();
  const [borrando, setBorrando] = useState(false);
  const t = textos.editor;
  const publicado = lugar.estado === "PUBLICADO";
  const alError = (e: unknown) => toast.error(mensajeDeError(e, comun.errorGenerico));
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Chip tono={publicado ? "exito" : "neutro"}>{textos.estados[lugar.estado]}</Chip>
      <Boton variante={publicado ? "secundario" : "primario"} cargando={publicar.isPending} onClick={() => publicar.mutate({ id: lugar.id, publicar: !publicado }, { onError: alError })}>
        {publicado ? t.despublicar : t.publicar}
      </Boton>
      {publicado && (
        <Link href={ruta(`/lugares/${lugar.slug}`)} className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-lago-600 hover:underline dark:text-lago-100">
          {t.verPublico}
        </Link>
      )}
      <Boton variante="fantasma" className="ml-auto text-error" onClick={() => setBorrando(true)}>
        {t.eliminar}
      </Boton>
      <Dialogo abierto={borrando} alCerrar={() => setBorrando(false)} titulo={t.eliminarTitulo} textoCerrar={comun.cerrar}>
        <div className="flex flex-col gap-4">
          <p className="text-pretty text-tinta-suave">{t.eliminarAviso}</p>
          <div className="flex justify-end gap-2">
            <Boton variante="secundario" onClick={() => setBorrando(false)}>
              {comun.cancelar}
            </Boton>
            <Boton variante="peligro" cargando={eliminar.isPending} onClick={() => eliminar.mutate(lugar.id, { onSuccess: () => router.replace(ruta("/admin/lugares")), onError: alError })}>
              {t.eliminar}
            </Boton>
          </div>
        </div>
      </Dialogo>
    </div>
  );
}

/** `/admin/lugares/nuevo` y `/admin/lugares/[id]`. */
export function EditorLugar({ textos, categorias }: { textos: Textos; categorias: Categorias }) {
  const id = useParametro("id");
  const comun = useComun();
  const ruta = useRuta();
  const nuevo = id === "";
  const lugar = useLugarAdmin(nuevo ? null : id);
  const volver = <BotonVolver respaldo={ruta("/admin/lugares")} etiqueta={textos.titulo} conTexto className="-ml-3 self-start" />;

  if (nuevo) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-2">
        {volver}
        <TituloPagina titulo={textos.editor.tituloNuevo} />
        <Formulario textos={textos} categorias={categorias} />
      </div>
    );
  }
  if (lugar.isPending) return <Cargando texto={comun.cargando} />;
  if (lugar.isError) return <ErrorCarga mensaje={mensajeDeError(lugar.error, comun.errorGenerico)} reintentar={() => lugar.refetch()} textoReintentar={comun.reintentar} />;
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        {volver}
        <TituloPagina titulo={lugar.data.nombre} subtitulo={`${lugar.data.ciudad}, ${lugar.data.region}`} />
      </div>
      <Acciones lugar={lugar.data} textos={textos} />
      <Fotos lugar={lugar.data} textos={textos.editor} />
      <Formulario key={lugar.data.id} lugar={lugar.data} textos={textos} categorias={categorias} />
    </div>
  );
}
