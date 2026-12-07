package pe.turismomach.anfitriones.dto;

import org.jspecify.annotations.Nullable;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record AnfitrionTarjeta(UUID id, String nombre, @Nullable String fotoUrl, String presentacion, List<String> idiomas,
                               List<String> especialidades, Instant verificadoEn) {}
