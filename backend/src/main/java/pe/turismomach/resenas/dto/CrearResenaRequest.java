package pe.turismomach.resenas.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.jspecify.annotations.Nullable;

import java.util.UUID;

public record CrearResenaRequest(
        @NotNull UUID solicitudId,
        @NotNull @Min(value = 1, message = "Elige de 1 a 5 estrellas.") @Max(value = 5, message = "Elige de 1 a 5 estrellas.") Integer estrellas,
        @Nullable @Size(max = 1000, message = "Máximo 1000 caracteres.") String texto
) {}
