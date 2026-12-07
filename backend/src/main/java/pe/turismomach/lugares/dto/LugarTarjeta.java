package pe.turismomach.lugares.dto;

import org.jspecify.annotations.Nullable;
import pe.turismomach.lugares.domain.Categoria;
import pe.turismomach.lugares.domain.EstadoLugar;

import java.util.UUID;

/** Un lugar en un listado. {@code distanciaKm} solo viene si se buscó por cercanía. */
public record LugarTarjeta(UUID id, String slug, String nombre, String resumen, Categoria categoria, EstadoLugar estado,
                           String ciudad, String region, double latitud, double longitud,
                           @Nullable Integer altitudM, @Nullable String fotoUrl, @Nullable Double distanciaKm) {}
