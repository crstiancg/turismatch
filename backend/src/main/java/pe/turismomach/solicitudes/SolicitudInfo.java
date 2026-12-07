package pe.turismomach.solicitudes;

/** @param estado PENDIENTE, ACEPTADA, RECHAZADA, CANCELADA o COMPLETADA */
public record SolicitudInfo(DatosSolicitud datos, String estado) {

    public boolean completada() {
        return "COMPLETADA".equals(estado);
    }
}
