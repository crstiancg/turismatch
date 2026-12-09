package pe.turismomach.identidad.dto;

import org.jspecify.annotations.Nullable;

import java.util.List;

/**
 * De dónde es y qué le gusta a la persona con sesión.
 *
 * @param pais      ISO 3166-1 alfa-2, o null si aún no respondió
 * @param region    slug del departamento del Perú, o null
 * @param intereses códigos de categorías
 */
public record Gustos(@Nullable String pais, @Nullable String region, List<String> intereses) {}
