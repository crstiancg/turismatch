package pe.turismomach.lugares.dto;

import java.util.List;
import java.util.UUID;

public record RegionDto(UUID id, String nombre, String slug, List<CiudadDto> ciudades) {}
