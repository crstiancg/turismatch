package pe.turismomach.ofertas.dto;

import org.jspecify.annotations.Nullable;
import pe.turismomach.identidad.PersonaResumen;
import pe.turismomach.lugares.LugarResumen;
import pe.turismomach.ofertas.domain.EstadoOferta;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record OfertaDetalle(UUID id, String titulo, String descripcion, Instant inicio, int duracionMin, BigDecimal precioPen,
                            int cuposTotales, int cuposDisponibles, String puntoEncuentro, List<String> idiomas, List<String> categorias,
                            EstadoOferta estado, @Nullable String motivoCancelacion, boolean finalizada,
                            LugarResumen lugar, PersonaResumen anfitrion, List<OfertaFotoDto> fotos) {}
