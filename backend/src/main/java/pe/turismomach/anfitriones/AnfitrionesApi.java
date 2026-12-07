package pe.turismomach.anfitriones;

import java.util.UUID;

/** Lo único del módulo anfitriones que pueden usar los demás módulos. */
public interface AnfitrionesApi {

    /** Tiene perfil de anfitrión verificado y activo (no suspendido). */
    boolean esAnfitrionActivo(UUID cuentaId);

    long contarAnfitriones();

    long contarVerificacionesPendientes();
}
