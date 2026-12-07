import { Suspense } from "react";
import { Contenedor } from "@/components/app/contenedor";
import { Cargando } from "@/components/ui/estados";
import { DetalleOferta } from "@/features/ofertas/detalle-oferta";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export default async function Oferta() {
  const t = await obtenerDiccionario();
  return (
    <Contenedor>
      <Suspense fallback={<Cargando texto={t.comun.cargando} />}>
        <DetalleOferta textos={t.ofertas} textosReportes={t.reportes} />
      </Suspense>
    </Contenedor>
  );
}
