package pe.turismomach.publicaciones.dto;

import org.jspecify.annotations.Nullable;
import pe.turismomach.identidad.PersonaResumen;
import pe.turismomach.lugares.LugarResumen;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Una publicación tal como se ve en el perfil y en el visor. El listado trae todas las fotos de cada
 * publicación: así el visor abre al instante, sin otra petición.
 *
 * @param fotos en orden; la primera es la portada de la rejilla
 */
public record PublicacionDetalle(UUID id, PersonaResumen anfitrion, @Nullable String texto, @Nullable LugarResumen lugar,
                                 List<FotoPublicacion> fotos, Instant creadaEn) {}
