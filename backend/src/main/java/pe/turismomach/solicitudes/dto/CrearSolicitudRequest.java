package pe.turismomach.solicitudes.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.jspecify.annotations.Nullable;

import java.util.UUID;

public record CrearSolicitudRequest(
        @NotNull UUID ofertaId,
        @NotNull @Min(value = 1, message = "Al menos 1 persona.") @Max(value = 10, message = "Máximo 10 personas por solicitud.") Integer personas,
        @Nullable @Size(max = 500, message = "El mensaje no puede pasar de 500 caracteres.") String mensaje
) {}
