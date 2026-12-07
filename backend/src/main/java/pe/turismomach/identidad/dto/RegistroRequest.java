package pe.turismomach.identidad.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import pe.turismomach.compartido.validacion.ContrasenaSegura;

public record RegistroRequest(
        @NotBlank(message = "Escribe tu nombre.") @Size(min = 2, max = 80, message = "El nombre debe tener entre 2 y 80 caracteres.") String nombre,
        @NotBlank(message = "Escribe tu correo.") @Email(message = "Ese correo no es válido.") @Size(max = 254) String email,
        @ContrasenaSegura String password
) {}
