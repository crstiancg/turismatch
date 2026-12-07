import { SoloAdmin } from "@/features/admin/solo-admin";
import { EditorLugar } from "@/features/admin/editor-lugar";
import { obtenerDiccionario } from "@/i18n/diccionarios";

export default async function Pagina() {
  const t = await obtenerDiccionario();
  return (
    <SoloAdmin cargando={t.comun.cargando}>
      <EditorLugar textos={t.admin.lugares} categorias={t.lugares.categorias} />
    </SoloAdmin>
  );
}
