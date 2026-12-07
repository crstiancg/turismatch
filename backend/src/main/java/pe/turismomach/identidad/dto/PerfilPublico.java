package pe.turismomach.identidad.dto;

import org.jspecify.annotations.Nullable;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record PerfilPublico(UUID id, String nombre, @Nullable String fotoUrl, @Nullable String bio,
                            List<String> idiomas, @Nullable String ciudad, boolean esAnfitrion, Instant miembroDesde) {}
