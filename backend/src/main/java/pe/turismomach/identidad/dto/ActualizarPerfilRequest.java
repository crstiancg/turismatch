package pe.turismomach.identidad.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.jspecify.annotations.Nullable;

import java.util.List;

public record ActualizarPerfilRequest(
        @NotBlank(message = "Escribe tu nombre.") @Size(min = 2, max = 80) String nombre,
        @Nullable @Size(max = 500, message = "La presentación no puede pasar de 500 caracteres.") String bio,
        @Nullable List<String> idiomas,
        @Nullable @Size(max = 80) String ciudad
) {}
