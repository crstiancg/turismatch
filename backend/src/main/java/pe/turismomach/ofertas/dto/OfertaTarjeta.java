package pe.turismomach.ofertas.dto;

import org.jspecify.annotations.Nullable;
import pe.turismomach.identidad.PersonaResumen;
import pe.turismomach.lugares.LugarResumen;
import pe.turismomach.ofertas.domain.EstadoOferta;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** Una oferta en un listado. {@code fotoUrl}: la de la oferta o, si no tiene, la del lugar. */
public record OfertaTarjeta(UUID id, String titulo, Instant inicio, int duracionMin, BigDecimal precioPen,
                            int cuposTotales, int cuposDisponibles, List<String> idiomas, List<String> categorias, EstadoOferta estado,
                            boolean finalizada, LugarResumen lugar, PersonaResumen anfitrion, @Nullable String fotoUrl) {}
