import type { Metadata } from "next";
import { Geist_Mono, Mona_Sans } from "next/font/google";
import { Providers } from "@/components/providers";
import { ConexionTiempoReal } from "@/features/tiempo-real/conexion-tiempo-real";
import { IDIOMAS } from "@/i18n/config";
import { SCRIPT_TEMA } from "@/lib/tema-script";
import { idiomaActual, obtenerDiccionario } from "@/i18n/diccionarios";
import "../globals.css";

// Mona Sans variable: el eje de ancho (wdth) permite titulares y logotipo más anchos con la misma familia.
const monaSans = Mona_Sans({ variable: "--font-mona-sans", subsets: ["latin"], axes: ["wdth"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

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
    // suppressHydrationWarning: el script de tema pone data-tema en <html> antes de que React hidrate.
    <html lang={idioma} className={`${monaSans.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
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
