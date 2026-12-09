package pe.turismomach.identidad.dto;

import org.jspecify.annotations.Nullable;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * @param pais      ISO 3166-1 alfa-2, o null
 * @param region    slug del departamento del Perú, o null
 * @param intereses códigos de categorías (lo que le gusta hacer)
 */
public record PerfilPublico(UUID id, String nombre, @Nullable String fotoUrl, @Nullable String bio,
                            List<String> idiomas, @Nullable String ciudad, @Nullable String pais, @Nullable String region,
                            List<String> intereses, boolean esAnfitrion, Instant miembroDesde) {}
