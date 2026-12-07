package pe.turismomach.lugares.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.jspecify.annotations.Nullable;
import pe.turismomach.lugares.domain.Categoria;

import java.util.UUID;

/** Crear o editar un lugar (panel admin). */
public record GuardarLugarRequest(
        @NotNull(message = "Elige la ciudad.") UUID ciudadId,
        @NotBlank(message = "Escribe el nombre.") @Size(max = 120) String nombre,
        @NotBlank(message = "Escribe un resumen corto.") @Size(max = 200, message = "El resumen no puede pasar de 200 caracteres.") String resumen,
        @NotBlank(message = "Escribe la descripción.") @Size(max = 5000) String descripcion,
        @NotNull(message = "Elige la categoría.") Categoria categoria,
        @NotNull @DecimalMin("-90") @DecimalMax("90") Double latitud,
        @NotNull @DecimalMin("-180") @DecimalMax("180") Double longitud,
        @Nullable @Min(-500) @Max(9000) Integer altitudM,
        @Nullable @Size(max = 1000) String comoLlegar,
        @Nullable @Size(max = 500) String clima,
        @Nullable @Size(max = 1000) String consejos
) {}
