package pe.turismomach.anfitriones;

import java.util.List;
import java.util.UUID;

/** Lo único del módulo anfitriones que pueden usar los demás módulos. */
public interface AnfitrionesApi {

    /** Tiene perfil de anfitrión verificado y activo (no suspendido). */
    boolean esAnfitrionActivo(UUID cuentaId);

    long contarAnfitriones();

    /** Los anfitriones que sigue una cuenta (para que el inicio muestre primero lo de ellos). */
    List<UUID> seguidosPor(UUID cuentaId);

    long contarVerificacionesPendientes();
}
