package pe.turismomach.identidad.dto;

import jakarta.validation.constraints.NotBlank;
import pe.turismomach.compartido.validacion.ContrasenaSegura;

public record CambiarPasswordRequest(@NotBlank(message = "Escribe tu contraseña actual.") String actual,
                                     @ContrasenaSegura String nueva) {}
