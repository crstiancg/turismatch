import Link from "next/link";
import { Marca } from "@/components/app/marca";
import { BotonTema } from "@/components/app/selector-tema";
import { IDIOMAS, type Idioma } from "@/i18n/config";
import type { Diccionario } from "@/i18n/diccionarios";
import { PARAMETRO_PORTADA } from "@/lib/portada";
import { cn } from "@/lib/utils";
import { FOTOS } from "./fotos";
import { ANCHO, Creditos } from "./partes";

type Textos = Diccionario["portada"]["pie"];
type TextosTema = Pick<Diccionario["nav"], "tema" | "temaSistema" | "temaClaro" | "temaOscuro" | "cambiarTema">;

const enlace = "text-sm text-white/65 transition-colors hover:text-white";

/** El pie, en el morado más oscuro de la marca: enlaces, idioma, tema y los créditos de todas las fotos. */
export function PiePortada({ idioma, textos, textosTema }: { idioma: Idioma; textos: Textos; textosTema: TextosTema }) {
  const ruta = (camino: string) => `/${idioma}${camino}`;
  const otro = IDIOMAS.find((i) => i !== idioma) ?? idioma;
  const columnas = [
    {
      titulo: textos.explora,
      enlaces: [
        { href: ruta("/inicio"), texto: textos.inicio },
        { href: ruta("/lugares"), texto: textos.lugares },
        { href: ruta("/ofertas"), texto: textos.experiencias },
      ],
    },
    {
      titulo: textos.comunidad,
      enlaces: [
        { href: ruta("/anfitrion"), texto: textos.serAnfitrion },
        { href: ruta("/ingresar"), texto: textos.ingresar },
        { href: ruta("/registro"), texto: textos.unete },
      ],
    },
  ];

  return (
    <footer className="bg-chicha-950 text-white">
      <div className={cn(ANCHO, "grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]")}>
        <div className="flex flex-col gap-4 sm:col-span-2 lg:col-span-1">
          <Marca sobreColor />
          <p className="max-w-sm text-sm text-pretty text-white/65">{textos.lema}</p>
        </div>
        {columnas.map((c) => (
          <nav key={c.titulo} aria-label={c.titulo} className="flex flex-col gap-3">
            <h2 className="text-sm font-bold">{c.titulo}</h2>
            <ul className="flex flex-col gap-2.5">
              {c.enlaces.map((e) => (
                <li key={e.href}>
                  <Link href={e.href} className={enlace}>
                    {e.texto}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className={cn(ANCHO, "flex flex-col gap-4 border-t border-white/10 py-6 text-xs text-white/60 lg:flex-row lg:items-start lg:justify-between lg:gap-12")}>
        <p className="shrink-0">© turismomach. {textos.hecho}</p>
        <Creditos fotos={Object.values(FOTOS)} etiqueta={textos.creditos} className="max-w-3xl opacity-100" />
        <div className="flex shrink-0 items-center gap-1">
          {/* `?portada`: quien ya conoce el sitio también ve la portada en el otro idioma, en vez de ir al inicio. */}
          <a
            href={`/${otro}?${PARAMETRO_PORTADA}`}
            hrefLang={otro}
            lang={otro}
            aria-label={textos.otroIdiomaEtiqueta}
            className="rounded-full px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-white/10"
          >
            {textos.otroIdioma}
          </a>
          <BotonTema textos={textosTema} className="text-white hover:bg-white/10 focus-visible:outline-inti-400" />
        </div>
      </div>
    </footer>
  );
}
