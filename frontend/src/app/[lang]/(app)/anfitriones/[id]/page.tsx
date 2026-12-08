import { Suspense } from "react";
import { Contenedor } from "@/components/app/contenedor";
import { Cargando } from "@/components/ui/estados";
import { PerfilAnfitrion } from "@/features/anfitriones/perfil-anfitrion";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export default async function Anfitrion() {
  const t = await obtenerDiccionario();
  return (
    <Contenedor>
      <Suspense fallback={<Cargando texto={t.comun.cargando} />}>
        <PerfilAnfitrion
          textos={t.anfitriones}
          textosPublicaciones={t.publicaciones}
          textosResenas={t.resenas}
          textosReportes={t.reportes}
          textosTarjeta={t.ofertas.tarjeta}
        />
      </Suspense>
    </Contenedor>
  );
}
