package pe.turismomach.lugares.dto;

import java.util.UUID;

public record CiudadDto(UUID id, String nombre, String slug, String zonaHoraria) {}
