package pe.turismomach.publicaciones;

import org.jspecify.annotations.Nullable;

import java.util.UUID;

/**
 * Lo que otros módulos ven de una publicación.
 *
 * @param portadaUrl la primera foto, para revisarla sin abrir el perfil
 */
public record PublicacionInfo(UUID id, UUID anfitrionId, @Nullable String texto, @Nullable String portadaUrl, boolean oculta) {}
