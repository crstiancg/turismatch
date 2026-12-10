import Link from "next/link";
import { Esqueleto } from "@/components/ui/estados";
import { FotoSuave } from "@/components/ui/foto-suave";
import { Icono } from "@/components/ui/iconos";
import type { Esquemas } from "@/lib/api/cliente";
import { enCelular } from "@/lib/tamano-foto";

export function FotoLugar({
  url,
  alt,
  sizes,
  prioridad = false,
  alCargar,
}: {
  url?: string | null;
  alt: string;
  sizes: string;
  prioridad?: boolean;
  alCargar?: (e: React.SyntheticEvent<HTMLImageElement>) => void;
}) {
  if (url) return <FotoSuave src={url} alt={alt} fill sizes={sizes} priority={prioridad} className="object-cover" onLoad={alCargar} />;
  return (
    <div aria-hidden className="flex size-full items-center justify-center bg-superficie text-tinta-suave">
      <Icono nombre="altitud" className="size-10" strokeWidth={1.25} />
    </div>
  );
}

/** Rejilla de fotos de lugares: la foto manda y el texto va debajo, sin recuadros. */
export function MosaicoLugares({ children }: { children: React.ReactNode }) {
  return <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-3 2xl:grid-cols-4">{children}</ul>;
}

export function MosaicoLugaresCargando({ n = 9 }: { n?: number }) {
  return (
    <MosaicoLugares>
      {Array.from({ length: n }, (_, i) => (
        <li key={i} className="flex flex-col gap-3">
          <Esqueleto className="aspect-[4/3] rounded-2xl" />
          <Esqueleto className="h-4 w-2/3" />
        </li>
      ))}
    </MosaicoLugares>
  );
}

export function TarjetaLugar({ lugar, href, categoria, distancia, prioridad }: { lugar: Esquemas["LugarTarjeta"]; href: string; categoria: string; distancia?: string; prioridad?: boolean }) {
  return (
    <li>
      <Link href={href} className="group flex flex-col gap-3 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lago-500">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-superficie">
          <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
            <FotoLugar url={lugar.fotoUrl} alt="" sizes={`(min-width: 1536px) 300px, (min-width: 1024px) 33vw, ${enCelular(50)}`} prioridad={prioridad} />
          </div>
          {distancia && <span className="absolute top-3 left-3 rounded-full bg-fondo px-2.5 py-1 text-xs font-medium text-tinta">{distancia}</span>}
        </div>
        <div>
          <h3 className="leading-snug font-semibold text-balance group-hover:underline sm:text-lg">{lugar.nombre}</h3>
          <p className="mt-0.5 text-sm text-tinta-suave">{categoria}</p>
          <p className="mt-1 hidden text-sm text-pretty text-tinta-suave sm:line-clamp-2">{lugar.resumen}</p>
        </div>
      </Link>
    </li>
  );
}
