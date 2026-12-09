package pe.turismomach.anfitriones.dto;

import org.jspecify.annotations.Nullable;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Un anfitrión en la búsqueda. {@code region}: dónde vive (slug); {@code cercania}: por qué sale primero para quien
 * busca (nulo si no es de su zona o no hay sesión); {@code sigues}: si quien busca ya lo sigue.
 */
public record AnfitrionTarjeta(UUID id, String nombre, @Nullable String fotoUrl, String presentacion, List<String> idiomas,
                               List<String> categorias, Instant verificadoEn, @Nullable String region,
                               @Nullable Cercania cercania, long seguidores, boolean sigues) {}
