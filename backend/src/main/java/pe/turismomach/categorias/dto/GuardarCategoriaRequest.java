package pe.turismomach.categorias.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.jspecify.annotations.Nullable;
import pe.turismomach.categorias.domain.ColorCategoria;

/** Crear o editar una categoría. Al crear, el código se arma con el nombre ("Playa y mar" → "playa-y-mar"). */
public record GuardarCategoriaRequest(
        @NotBlank(message = "Escribe el nombre.") @Size(min = 2, max = 60, message = "El nombre debe tener entre 2 y 60 caracteres.") String nombre,
        @NotBlank(message = "Escribe el nombre en inglés.") @Size(min = 2, max = 60, message = "El nombre en inglés debe tener entre 2 y 60 caracteres.") String nombreEn,
        @Nullable @Size(max = 120, message = "El detalle no puede pasar de 120 caracteres.") String detalle,
        @Nullable @Size(max = 120, message = "El detalle en inglés no puede pasar de 120 caracteres.") String detalleEn,
        @NotNull(message = "Elige un color.") ColorCategoria color,
        @NotNull @Min(0) @Max(9999) Integer orden,
        @NotNull Boolean activa
) {}
