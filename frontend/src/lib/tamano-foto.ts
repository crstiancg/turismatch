/**
 * El tramo del celular de un `sizes`, con tope de 2× en las pantallas muy densas.
 *
 * Un celular de 3× pedía las fotos al triple de su ancho en pantalla (1 200 px para una foto de borde a borde): cuatro
 * veces lo que baja la PC, y la red hasta el servidor se traba a ratos. Con 2× la foto pesa más o menos la mitad y a
 * simple vista no cambia (Instagram sirve como máximo 1 080 px). En pantallas de menos de 2,5× no cambia nada.
 *
 * Va al final de `sizes`, después de los tramos de escritorio: `(min-width: 640px) 608px, ${enCelular(100)}`.
 */
export function enCelular(vw: number): string {
  return `(min-resolution: 2.5dppx) ${Math.round((vw * 2) / 3)}vw, ${vw}vw`;
}
