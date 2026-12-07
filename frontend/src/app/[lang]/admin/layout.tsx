import { CabeceraAdmin, BarraAdmin } from "@/features/admin/navegacion-admin";
import { SoloAdminSilencioso } from "@/features/admin/solo-admin";
import { obtenerDiccionario } from "@/i18n/diccionarios";

/**
 * El panel admin es otra aplicación: no comparte el marco de viajeros y anfitriones
 * (está fuera del grupo `(app)`), tiene su propia barra y su salida a la app.
 * El layout siempre renderiza `children`: cada página exige el rol con `SoloAdmin`
 * (ver solo-admin.tsx). El backend vuelve a exigir ADMIN en cada endpoint.
 */
export default async function LayoutAdmin({ children }: LayoutProps<"/[lang]/admin">) {
  const t = await obtenerDiccionario();
  return (
    <div className="flex min-h-dvh flex-1">
      <SoloAdminSilencioso>
        <BarraAdmin textos={t.admin.nav} />
      </SoloAdminSilencioso>
      <div className="flex min-w-0 flex-1 flex-col">
        <SoloAdminSilencioso>
          <CabeceraAdmin textos={t.admin.nav} />
        </SoloAdminSilencioso>
        <main id="contenido" className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-16 sm:px-8 sm:pt-10">
          {children}
        </main>
      </div>
    </div>
  );
}
