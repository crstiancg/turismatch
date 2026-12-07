package pe.turismomach.anfitriones.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

public record ActualizarAnfitrionRequest(
        @NotBlank @Size(min = 30, max = 1000, message = "Escribe entre 30 y 1000 caracteres.") String presentacion,
        @NotEmpty(message = "Elige al menos un idioma.") List<String> idiomas,
        @NotNull @Size(max = 6, message = "Hasta 6 especialidades.") List<@NotBlank @Size(max = 30) String> especialidades,
        @NotNull @Size(max = 20, message = "Hasta 20 lugares.") List<UUID> lugarIds
) {}
