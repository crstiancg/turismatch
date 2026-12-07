import { Suspense } from "react";
import { Contenedor } from "@/components/app/contenedor";
import { Cargando } from "@/components/ui/estados";
import { DetalleLugar } from "@/features/lugares/detalle-lugar";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export default async function Lugar() {
  const t = await obtenerDiccionario();
  return (
    <Contenedor>
      <Suspense fallback={<Cargando texto={t.comun.cargando} />}>
        <DetalleLugar textos={t.lugares} textosPublicacion={t.feed.publicacion} />
      </Suspense>
    </Contenedor>
  );
}
