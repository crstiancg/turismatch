package pe.turismomach.categorias.dto;

import org.jspecify.annotations.Nullable;
import pe.turismomach.categorias.domain.ColorCategoria;

/** Una categoría con sus nombres en los dos idiomas: el frontend elige según el idioma de la página. */
public record CategoriaDto(String codigo, String nombre, String nombreEn, @Nullable String detalle,
                           @Nullable String detalleEn, ColorCategoria color, @Nullable String fotoUrl, int orden,
                           boolean activa) {}
