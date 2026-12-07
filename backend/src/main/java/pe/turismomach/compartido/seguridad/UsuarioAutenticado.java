package pe.turismomach.compartido.seguridad;

import java.security.Principal;
import java.util.Set;
import java.util.UUID;

/**
 * Quién hace la petición. Es el principal de Spring Security en HTTP y en WebSocket; en los
 * controllers se recibe con {@code @AuthenticationPrincipal UsuarioAutenticado yo}.
 *
 * @param permisos permisos efectivos (los de sus roles); ver {@link Permisos}
 */
public record UsuarioAutenticado(UUID id, String email, Set<String> roles, Set<String> permisos) implements Principal {

    /** Nombre del principal = id de la cuenta (lo usa STOMP para los destinos /user/...). */
    @Override
    public String getName() {
        return id.toString();
    }

    public boolean puede(String permiso) {
        return permisos.contains(permiso);
    }

    public boolean tieneRol(String rol) {
        return roles.contains(rol);
    }
}
