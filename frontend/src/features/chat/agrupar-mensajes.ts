/** Cuánto silencio separa dos bloques de mensajes (con fecha y hora en medio), como en Messenger. */
export const PAUSA_MINUTOS = 15;

type ConAutor = { autorId: string; enviadoEn: string };

export type MensajeEnGrupo<T> = {
  m: T;
  mio: boolean;
  /** Fecha y hora a mostrar centrada antes de este mensaje (abre un bloque nuevo). */
  separador: string | null;
  /** Primero o último de una racha seguida de la misma persona: define las esquinas y dónde va el avatar. */
  primero: boolean;
  ultimo: boolean;
};

/** Ordena la lista (de más antiguo a más nuevo) en bloques y rachas para dibujarla como un chat. */
export function agruparMensajes<T extends ConAutor>(lista: T[], yo: string | undefined, pausaMinutos = PAUSA_MINUTOS): MensajeEnGrupo<T>[] {
  const pausa = pausaMinutos * 60_000;
  const corte = (i: number) => i === 0 || Date.parse(lista[i].enviadoEn) - Date.parse(lista[i - 1].enviadoEn) > pausa;
  return lista.map((m, i) => {
    const nuevoBloque = corte(i);
    const siguienteCorta = i === lista.length - 1 || corte(i + 1) || lista[i + 1].autorId !== m.autorId;
    return {
      m,
      mio: m.autorId === yo,
      separador: nuevoBloque ? m.enviadoEn : null,
      primero: nuevoBloque || lista[i - 1].autorId !== m.autorId,
      ultimo: siguienteCorta,
    };
  });
}
