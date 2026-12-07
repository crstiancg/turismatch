package pe.turismomach.notificaciones.domain;

/** Cada tipo tiene su texto en los diccionarios del frontend (`notificaciones.tipos.<TIPO>`). */
public enum TipoNotificacion {
    BIENVENIDA,
    VERIFICACION_APROBADA,
    VERIFICACION_RECHAZADA,
    SOLICITUD_RECIBIDA,
    SOLICITUD_ACEPTADA,
    SOLICITUD_RECHAZADA,
    SOLICITUD_CANCELADA_POR_VIAJERO,
    SOLICITUD_CANCELADA_POR_OFERTA,
    SOLICITUD_COMPLETADA,
    MENSAJE_NUEVO,
    RESENA_RECIBIDA
}
