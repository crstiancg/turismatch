/** Clave de localStorage del tema elegido (compartida por el script en línea y `lib/tema.ts`). */
export const CLAVE_TEMA = "turismomach.tema";

/**
 * Se ejecuta en <head> antes de pintar: aplica el tema guardado para que la página no aparezca un instante
 * en el otro modo. Es texto porque va dentro de un <script> en línea del layout raíz (Server Component).
 */
export const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem("${CLAVE_TEMA}");if(t==="claro"||t==="oscuro")document.documentElement.dataset.tema=t}catch(e){}})()`;
