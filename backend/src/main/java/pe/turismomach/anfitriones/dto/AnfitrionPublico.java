package pe.turismomach.anfitriones.dto;

import org.jspecify.annotations.Nullable;
import pe.turismomach.lugares.LugarResumen;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** El perfil público. {@code sigues}: si quien mira lo sigue (siempre falso sin sesión). */
public record AnfitrionPublico(UUID id, String nombre, @Nullable String fotoUrl, String presentacion, List<String> idiomas,
                               List<String> categorias, List<LugarResumen> lugares, Instant verificadoEn,
                               @Nullable String region, long seguidores, boolean sigues) {}
