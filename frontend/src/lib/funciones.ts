/**
 * Interruptores de partes de la app que se apagan por un tiempo sin borrar su código.
 *
 * `CHAT_ACTIVO`: los mensajes (chat) están apagados **hasta nuevo aviso**, por pedido del usuario (2026-12-09).
 * Con `false` no hay "Mensajes" en el menú ni en la cabecera, `/mensajes` lleva al inicio, no hay botones hacia el
 * chat (planes, bandeja, detalle de la salida) y la columna de la derecha muestra los avisos en su lugar.
 * El backend del chat sigue igual. Para volver a encenderlo, basta con poner `true`.
 */
export const CHAT_ACTIVO = false;
