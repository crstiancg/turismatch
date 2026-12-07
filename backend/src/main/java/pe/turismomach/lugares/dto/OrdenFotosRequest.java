package pe.turismomach.lugares.dto;

import jakarta.validation.constraints.NotEmpty;

import java.util.List;
import java.util.UUID;

/** Ids de las fotos en el orden deseado (la primera es la portada). */
public record OrdenFotosRequest(@NotEmpty List<UUID> fotoIds) {}
