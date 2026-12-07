package pe.turismomach.identidad.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(
        @NotBlank(message = "Escribe tu correo.") @Size(max = 254) String email,
        @NotBlank(message = "Escribe tu contraseña.") @Size(max = 72) String password
) {}
