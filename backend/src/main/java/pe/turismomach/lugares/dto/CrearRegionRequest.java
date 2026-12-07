package pe.turismomach.lugares.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CrearRegionRequest(@NotBlank(message = "Escribe el nombre.") @Size(max = 80) String nombre) {}
