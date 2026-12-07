package pe.turismomach.anfitriones.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** @param observacion la ve la persona: qué falta o qué corregir para volver a intentarlo */
public record RechazarRequest(@NotBlank(message = "Explica el motivo para que pueda corregirlo.") @Size(max = 500) String observacion) {}
