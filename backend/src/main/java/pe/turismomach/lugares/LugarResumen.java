package pe.turismomach.lugares;

import org.jspecify.annotations.Nullable;

import java.util.UUID;

/** Lo que otros módulos muestran de un lugar (en una oferta, en un perfil de anfitrión…). */
public record LugarResumen(UUID id, String slug, String nombre, String ciudad, String zonaHoraria,
                           @Nullable String fotoUrl, double latitud, double longitud) {}
