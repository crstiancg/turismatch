"use client";

import { useMemo, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { useComun, useRuta } from "@/components/app/contexto";
import { ElegirFechaHora } from "@/components/app/elegir-fecha-hora";
import { ElegirIdiomas } from "@/components/app/elegir-idiomas";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo, Entrada, ariaCampo } from "@/components/ui/campo";
import { Desplegable, type OpcionDesplegable } from "@/components/ui/desplegable";
import { ElegirNumero } from "@/components/ui/elegir-numero";
import { SelectorCategorias } from "@/features/categorias/selector-categorias";
import { opcionesDeLugar } from "@/features/lugares/opciones-lugar";
import { useLugar, useLugaresDelMapa } from "@/features/lugares/use-lugares";
import type { Diccionario } from "@/i18n/diccionarios";
import { cn } from "@/lib/utils";
import type { Esquemas } from "@/lib/api/cliente";
import { duracion, interpolar, localAUtc, utcALocal } from "@/lib/formato";
import { mostrarErrorDeEnvio } from "@/lib/formularios";
import { useGuardarOferta } from "./use-ofertas";

type Textos = Diccionario["ofertas"]["formulario"];

/** Duraciones habituales: más fácil que escribir minutos. */
const DURACIONES = [30, 60, 90, 120, 180, 240, 300, 360, 480, 600, 720, 1440, 2880, 4320];

const esquema = (t: Textos) =>
  z.object({
    lugarSlug: z.string().min(1, t.errores.lugar),
    titulo: z.string().trim().min(5, t.errores.titulo).max(120, t.errores.titulo),
    descripcion: z.string().trim().min(30, t.errores.descripcion).max(5000, t.errores.descripcion),
    inicio: z.string().min(1, t.errores.inicio),
    duracionMin: z.coerce.number<string>().int().min(30).max(4320),
    cuposTotales: z.coerce.number<string>().int(t.errores.cupos).min(1, t.errores.cupos).max(50, t.errores.cupos),
    precioPen: z.coerce.number<string>().min(0, t.errores.precio).max(99999, t.errores.precio),
    puntoEncuentro: z.string().trim().min(1, t.errores.puntoEncuentro).max(300),
    idiomas: z.array(z.string()).min(1, t.errores.idiomas),
    categorias: z.array(z.string()).min(1, t.errores.categorias).max(3, t.errores.categorias),
  });

type ValoresFormulario = z.input<ReturnType<typeof esquema>>;
type ValoresValidados = z.output<ReturnType<typeof esquema>>;

export function FormularioOferta({ oferta, textos }: { oferta?: Esquemas["OfertaDetalle"]; textos: Textos }) {
  const comun = useComun();
  const ruta = useRuta();
  const router = useRouter();
  const lugares = useLugaresDelMapa();
  const guardar = useGuardarOferta();
  const form = useForm<ValoresFormulario, unknown, ValoresValidados>({
    resolver: zodResolver(esquema(textos)),
    defaultValues: oferta
      ? {
          lugarSlug: oferta.lugar.slug,
          titulo: oferta.titulo,
          descripcion: oferta.descripcion,
          inicio: utcALocal(oferta.inicio, oferta.lugar.zonaHoraria),
          duracionMin: String(oferta.duracionMin),
          cuposTotales: String(oferta.cuposTotales),
          precioPen: String(oferta.precioPen),
          puntoEncuentro: oferta.puntoEncuentro,
          idiomas: oferta.idiomas,
          categorias: oferta.categorias,
        }
      : { lugarSlug: "", titulo: "", descripcion: "", inicio: "", duracionMin: "240", cuposTotales: "6", precioPen: "0", puntoEncuentro: "", idiomas: ["es"], categorias: [] },
  });
  const { errors } = form.formState;
  const slug = useWatch({ control: form.control, name: "lugarSlug" });
  // La zona horaria sale del detalle del lugar elegido: la hora se escribe en la del lugar.
  const lugar = useLugar(slug);
  const zona = slug ? lugar.data?.zonaHoraria : undefined;

  const opcionesLugar = useMemo(() => opcionesDeLugar(lugares.data, { clave: "slug" }), [lugares.data]);
  const opcionesDuracion: OpcionDesplegable[] = DURACIONES.map((d) => ({
    valor: String(d),
    etiqueta: d >= 1440 ? interpolar(d === 1440 ? textos.unDia : textos.dias, { n: d / 1440 }) : duracion(d),
  }));

  const enviar = form.handleSubmit((v) => {
    if (!lugar.data) return;
    const body: Esquemas["GuardarOfertaRequest"] = {
      lugarId: lugar.data.id,
      titulo: v.titulo,
      descripcion: v.descripcion,
      inicio: localAUtc(v.inicio, lugar.data.zonaHoraria),
      duracionMin: v.duracionMin,
      cuposTotales: v.cuposTotales,
      precioPen: v.precioPen,
      puntoEncuentro: v.puntoEncuentro,
      idiomas: v.idiomas,
      categorias: v.categorias,
    };
    guardar.mutate(
      { id: oferta?.id, body },
      {
        onSuccess: (o) => {
          toast.success(oferta ? textos.guardada : textos.creada);
          if (!oferta) router.replace(ruta(`/anfitrion/ofertas/${o.id}`));
        },
        onError: (e) =>
          mostrarErrorDeEnvio(e, form.setError, ["titulo", "descripcion", "inicio", "duracionMin", "cuposTotales", "precioPen", "puntoEncuentro", "idiomas", "categorias"], comun.errorGenerico),
      },
    );
  });

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-12">
      <Seccion titulo={textos.secciones.plan}>
        <Campo id="lugar" etiqueta={textos.lugar} error={errors.lugarSlug?.message} ayuda={textos.lugarAyuda}>
          <Controller
            control={form.control}
            name="lugarSlug"
            render={({ field }) => (
              <Desplegable
                {...ariaCampo("lugar", errors.lugarSlug?.message)}
                valor={field.value}
                alCambiar={field.onChange}
                opciones={opcionesLugar}
                placeholder={textos.eligeLugar}
                etiqueta={textos.lugar}
                buscar={textos.buscarLugar}
                sinResultados={textos.sinLugares}
                disabled={Boolean(oferta)}
                anchoPanel="w-[28rem]"
              />
            )}
          />
        </Campo>
        <Campo id="titulo" etiqueta={textos.titulo} error={errors.titulo?.message} ayuda={textos.tituloAyuda}>
          <Entrada maxLength={120} {...ariaCampo("titulo", errors.titulo?.message)} {...form.register("titulo")} />
        </Campo>
        <Campo id="descripcion" etiqueta={textos.descripcion} error={errors.descripcion?.message} ayuda={textos.descripcionAyuda}>
          <AreaTexto maxLength={5000} className="min-h-40" {...ariaCampo("descripcion", errors.descripcion?.message)} {...form.register("descripcion")} />
        </Campo>
        <Controller
          control={form.control}
          name="categorias"
          render={({ field, fieldState }) => (
            <fieldset>
              <legend className="text-sm font-medium">{textos.categorias}</legend>
              <p id="categorias-ayuda" className="mt-1 mb-3 text-sm text-tinta-suave">
                {textos.categoriasAyuda}
              </p>
              <SelectorCategorias valor={field.value} alCambiar={field.onChange} maximo={3} etiqueta={textos.categorias} descritoPor="categorias-ayuda" />
              {fieldState.error?.message && (
                <p role="alert" className="mt-2 text-sm text-error">
                  {fieldState.error.message}
                </p>
              )}
            </fieldset>
          )}
        />
      </Seccion>

      <Seccion titulo={textos.secciones.cuando}>
        <div className="grid gap-6 sm:grid-cols-[1fr_14rem]">
          <Campo id="inicio" etiqueta={textos.inicio} error={errors.inicio?.message} ayuda={zona ? interpolar(textos.inicioAyuda, { zona }) : textos.inicioSinLugar}>
            <Controller
              control={form.control}
              name="inicio"
              render={({ field }) => (
                <ElegirFechaHora
                  {...ariaCampo("inicio", errors.inicio?.message)}
                  valor={field.value}
                  alCambiar={field.onChange}
                  disabled={!zona}
                  textos={{ placeholder: textos.eligeFecha, hora: textos.hora, mesAnterior: textos.mesAnterior, mesSiguiente: textos.mesSiguiente }}
                />
              )}
            />
          </Campo>
          <Campo id="duracion" etiqueta={textos.duracion} error={errors.duracionMin?.message}>
            <Controller
              control={form.control}
              name="duracionMin"
              render={({ field }) => (
                <Desplegable {...ariaCampo("duracion", errors.duracionMin?.message)} valor={field.value} alCambiar={field.onChange} opciones={opcionesDuracion} placeholder={textos.duracion} etiqueta={textos.duracion} anchoPanel="w-56" />
              )}
            />
          </Campo>
        </div>
        <Campo id="punto" etiqueta={textos.puntoEncuentro} error={errors.puntoEncuentro?.message} ayuda={textos.puntoEncuentroAyuda}>
          <Entrada maxLength={300} {...ariaCampo("punto", errors.puntoEncuentro?.message)} {...form.register("puntoEncuentro")} />
        </Campo>
      </Seccion>

      <Seccion titulo={textos.secciones.grupo}>
        <div className="grid gap-6 sm:grid-cols-2">
          <Campo id="cupos" etiqueta={textos.cupos} error={errors.cuposTotales?.message} ayuda={textos.cuposAyuda}>
            <Controller
              control={form.control}
              name="cuposTotales"
              render={({ field }) => (
                <ElegirNumero {...ariaCampo("cupos", errors.cuposTotales?.message)} valor={field.value} alCambiar={field.onChange} min={1} max={50} menos={textos.menosCupos} mas={textos.masCupos} />
              )}
            />
          </Campo>
          <Campo id="precio" etiqueta={textos.precio} error={errors.precioPen?.message} ayuda={textos.precioAyuda}>
            <Controller
              control={form.control}
              name="precioPen"
              render={({ field }) => {
                const gratis = Number(field.value) === 0;
                return (
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <span aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-semibold text-tinta-suave">
                        S/
                      </span>
                      <Entrada type="number" inputMode="decimal" min={0} step="0.5" className="pl-10 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" {...ariaCampo("precio", errors.precioPen?.message)} {...field} />
                    </div>
                    <button
                      type="button"
                      aria-pressed={gratis}
                      onClick={() => field.onChange("0")}
                      className={cn(
                        "inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-lago-500",
                        gratis ? "bg-violeta-500 text-white dark:bg-inti-400 dark:text-chicha-950" : "bg-superficie hover:bg-chicha-100 dark:hover:bg-white/10",
                      )}
                    >
                      {textos.gratis}
                    </button>
                  </div>
                );
              }}
            />
          </Campo>
        </div>
        <Controller
          control={form.control}
          name="idiomas"
          render={({ field, fieldState }) => <ElegirIdiomas leyenda={textos.idiomas} valor={field.value} alCambiar={field.onChange} error={fieldState.error?.message} />}
        />
      </Seccion>

      <Boton type="submit" tamano="lg" className="self-start" cargando={guardar.isPending} disabled={Boolean(slug) && !lugar.data}>
        {oferta ? comun.guardarCambios : textos.crear}
      </Boton>
    </form>
  );
}

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6">
      <h2 className="text-xl font-bold tracking-tight">{titulo}</h2>
      {children}
    </section>
  );
}
