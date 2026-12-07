package pe.turismomach.identidad.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SuspenderRequest(@NotBlank(message = "Indica el motivo.") @Size(max = 300) String motivo) {}
