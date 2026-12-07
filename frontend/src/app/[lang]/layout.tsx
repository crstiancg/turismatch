import type { Metadata } from "next";
import { Geist_Mono, Instrument_Sans, Instrument_Serif } from "next/font/google";
import { Providers } from "@/components/providers";
import { ConexionTiempoReal } from "@/features/tiempo-real/conexion-tiempo-real";
import { IDIOMAS } from "@/i18n/config";
import { idiomaActual, obtenerDiccionario } from "@/i18n/diccionarios";
import "../globals.css";

const instrumentSans = Instrument_Sans({ variable: "--font-instrument-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// Serif editorial solo para titulares de contenido (experiencias, lugares, fechas): le da voz propia.
const instrumentSerif = Instrument_Serif({ variable: "--font-instrument-serif", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

export async function generateStaticParams() {
  return IDIOMAS.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await obtenerDiccionario();
  return { title: { default: t.meta.titulo, template: `%s · ${t.meta.titulo}` }, description: t.meta.descripcion };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const idioma = await idiomaActual();
  const t = await obtenerDiccionario();
  return (
    <html lang={idioma} className={`${instrumentSans.variable} ${instrumentSerif.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Providers idioma={idioma} comun={t.comun}>
          <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-superficie focus:px-4 focus:py-2">
            {t.comun.saltarAlContenido}
          </a>
          {children}
          <ConexionTiempoReal plantillas={t.avisos.tipos} />
        </Providers>
      </body>
    </html>
  );
}
