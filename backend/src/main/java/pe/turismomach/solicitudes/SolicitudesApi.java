package pe.turismomach.solicitudes;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/** Lo único del módulo solicitudes que pueden usar los demás módulos. */
public interface SolicitudesApi {

    Optional<SolicitudInfo> info(UUID solicitudId);

    /** Cantidad de solicitudes por estado (tablero del admin). */
    Map<String, Long> contarPorEstado();
}
