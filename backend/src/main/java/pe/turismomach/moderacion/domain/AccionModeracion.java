package pe.turismomach.moderacion.domain;

/** Qué hace el admin al resolver. No toda acción aplica a todo tipo (ver ObjetivoReportable). */
public enum AccionModeracion {
    /** Descartar: el reporte no procede. */
    NINGUNA,
    /** Oculta una reseña o un mensaje. */
    OCULTAR_CONTENIDO,
    /** Cancela una oferta (avisa a quienes se habían unido). */
    CANCELAR_OFERTA,
    /** Suspende la cuenta responsable del contenido. */
    SUSPENDER_CUENTA
}
