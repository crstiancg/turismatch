package pe.turismomach.solicitudes;

/**
 * @param porOferta true si se canceló porque el anfitrión (o la moderación) canceló la oferta;
 *                  false si la canceló el viajero
 */
public record SolicitudCancelada(DatosSolicitud datos, boolean porOferta, String motivo) {}
