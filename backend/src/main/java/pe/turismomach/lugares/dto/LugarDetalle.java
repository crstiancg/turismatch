package pe.turismomach.lugares.dto;

import org.jspecify.annotations.Nullable;
import pe.turismomach.lugares.domain.Categoria;
import pe.turismomach.lugares.domain.EstadoLugar;

import java.util.List;
import java.util.UUID;

public record LugarDetalle(UUID id, String slug, String nombre, String resumen, String descripcion, Categoria categoria,
                           EstadoLugar estado, UUID ciudadId, String ciudad, String zonaHoraria, String region,
                           double latitud, double longitud, @Nullable Integer altitudM,
                           @Nullable String comoLlegar, @Nullable String clima, @Nullable String consejos,
                           List<LugarFotoDto> fotos) {}
