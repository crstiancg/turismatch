package pe.turismomach.anfitriones.dto;

import org.jspecify.annotations.Nullable;
import pe.turismomach.lugares.LugarResumen;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record AnfitrionPublico(UUID id, String nombre, @Nullable String fotoUrl, String presentacion, List<String> idiomas,
                               List<String> especialidades, List<LugarResumen> lugares, Instant verificadoEn) {}
