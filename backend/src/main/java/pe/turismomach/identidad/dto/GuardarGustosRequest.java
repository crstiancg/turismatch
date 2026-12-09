package pe.turismomach.identidad.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.jspecify.annotations.Nullable;

import java.util.List;

/**
 * Las respuestas de bienvenida (o su edición desde el perfil).
 *
 * @param pais      ISO 3166-1 alfa-2 en mayúsculas ("PE", "AR"…)
 * @param region    slug del departamento; obligatorio si {@code pais} es "PE"
 * @param intereses códigos de categorías activas
 */
public record GuardarGustosRequest(
        @NotBlank(message = "Cuéntanos de dónde eres.") @Pattern(regexp = "[A-Z]{2}", message = "Elige un país de la lista.") String pais,
        @Nullable @Size(max = 40) String region,
        @NotNull @Size(min = 3, max = 20, message = "Elige al menos 3 cosas que te gusten.") List<String> intereses
) {}
