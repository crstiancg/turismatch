package pe.turismomach.identidad.dto;

import jakarta.validation.constraints.NotBlank;
import pe.turismomach.compartido.validacion.ContrasenaSegura;

public record RestablecerPasswordRequest(@NotBlank String token, @ContrasenaSegura String nuevaPassword) {}
