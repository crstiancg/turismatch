"use client";

import { UserRound } from "lucide-react";
import { useIdioma } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { anilloMarca } from "@/lib/colores-marca";
import { interpolar, locale } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { armarAsientos, nombresQueVan } from "./asientos";

type Textos = Diccionario["ofertas"]["detalle"]["unirse"];

const ASIENTO = "size-9 shrink-0 rounded-full sm:size-10";

/**
 * Cada cupo de la salida como un círculo: la foto de quien ya va (con un anillo de color), sus acompañantes con el mismo
 * color y los libres punteados. Así se entiende de un vistazo cuánta gente hay y cuánto sitio queda.
 */
export function QuienesVan({
  van,
  cuposTotales,
  cuposDisponibles,
  yoId,
  textos,
}: {
  van: Esquemas["IntegranteSalida"][];
  cuposTotales: number;
  cuposDisponibles: number;
  yoId?: string;
  textos: Textos;
}) {
  const idioma = useIdioma();
  const { asientos, libresOcultos } = armarAsientos(van, cuposTotales, yoId);
  const ocupados = cuposTotales - cuposDisponibles;
  const resumen = ocupados === 0 ? textos.nadie : interpolar(ocupados === 1 ? textos.vaUno : textos.van, { n: ocupados });
  const quedan =
    ocupados === 0 ? null : cuposDisponibles === 0 ? textos.sinCupos : interpolar(cuposDisponibles === 1 ? textos.quedaUno : textos.quedan, { n: cuposDisponibles });

  return (
    <section aria-labelledby="quienes-van" className="flex flex-col gap-3.5">
      <h2 id="quienes-van" className="text-lg font-bold tracking-tight">
        {textos.quienesVan}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {asientos.map((a, i) => (
          <li key={i} className="flex">
            {a.tipo === "persona" ? (
              <span title={a.soyYo ? textos.tu : a.persona.nombre} className="flex">
                <Avatar
                  nombre={a.persona.nombre}
                  fotoUrl={a.persona.fotoUrl}
                  tamano="md"
                  // El avatar fija su tamaño en línea (44 px); aquí se iguala al de los otros cupos.
                  className={cn(ASIENTO, "size-9! ring-[3px] ring-offset-2 ring-offset-fondo sm:size-10!", anilloMarca(a.color))}
                />
              </span>
            ) : a.tipo === "acompanante" ? (
              <span
                role="img"
                aria-label={interpolar(textos.acompanante, { nombre: a.de.nombre })}
                title={interpolar(textos.acompanante, { nombre: a.de.nombre })}
                className={cn(ASIENTO, "flex items-center justify-center bg-superficie text-tinta-suave ring-[3px] ring-offset-2 ring-offset-fondo", anilloMarca(a.color))}
              >
                <UserRound aria-hidden className="size-4.5" />
              </span>
            ) : (
              <span role="img" aria-label={textos.libre} title={textos.libre} className={cn(ASIENTO, "border-2 border-dashed border-tinta-suave/35")} />
            )}
          </li>
        ))}
        {libresOcultos > 0 && (
          <li className="flex">
            <span
              role="img"
              aria-label={interpolar(textos.masLibres, { n: libresOcultos })}
              className={cn(ASIENTO, "flex items-center justify-center border-2 border-dashed border-tinta-suave/35 text-sm font-semibold text-tinta-suave")}
            >
              +{libresOcultos}
            </span>
          </li>
        )}
      </ul>
      <div className="text-pretty">
        <p className="font-semibold">
          {resumen}
          {quedan && <span className="font-normal text-tinta-suave"> · {quedan}</span>}
        </p>
        {van.length > 0 && <p className="mt-0.5 text-sm text-tinta-suave">{nombresQueVan(van, textos.tu, locale(idioma), yoId)}</p>}
      </div>
    </section>
  );
}
