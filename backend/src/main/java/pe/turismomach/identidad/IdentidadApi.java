package pe.turismomach.identidad;

import pe.turismomach.compartido.seguridad.UsuarioAutenticado;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/** Lo único del módulo identidad que pueden usar los demás módulos. */
public interface IdentidadApi {

    /** Valida un access token y devuelve quién es, o vacío si no vale (vencido, cuenta suspendida…). */
    Optional<UsuarioAutenticado> autenticarToken(String accessToken);

    /** Nombre y foto de varias personas en una sola consulta (para listados, sin N+1). */
    Map<UUID, PersonaResumen> resumenes(Collection<UUID> cuentaIds);

    default PersonaResumen resumen(UUID cuentaId) {
        return resumenes(java.util.List.of(cuentaId)).getOrDefault(cuentaId, PersonaResumen.desconocida(cuentaId));
    }

    Optional<String> email(UUID cuentaId);

    /** Las cuentas cuyo nombre contiene el texto, sin tildes ni mayúsculas (hasta 500). Texto vacío: ninguna. */
    List<UUID> buscarPorNombre(String texto);

    /** Sus gustos y su región, para recomendarle salidas. Sin perfil, {@link GustosDePersona#NINGUNO}. */
    GustosDePersona gustos(UUID cuentaId);

    boolean tieneRol(UUID cuentaId, String rol);

    /** Agrega un rol (p. ej. ANFITRION al aprobar una verificación). Queda en la auditoría. */
    void asignarRol(UUID cuentaId, String rol, UUID actorId);

    /** Suspende una cuenta: no puede entrar y sus sesiones se cierran. Queda en la auditoría. */
    void suspender(UUID cuentaId, String motivo, UUID actorId);

    long contarCuentas();

    long contarConRol(String rol);
}
