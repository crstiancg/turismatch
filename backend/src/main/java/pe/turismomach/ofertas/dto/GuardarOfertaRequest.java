package pe.turismomach.ofertas.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Crear o editar una oferta.
 *
 * @param inicio    instante UTC (el frontend lo arma con la hora local del lugar)
 * @param precioPen  precio referencial por persona en soles; 0 = gratis
 * @param categorias de qué va la salida (códigos de categorías): conecta la salida con los gustos de la gente
 */
public record GuardarOfertaRequest(
        @NotNull(message = "Elige el lugar.") UUID lugarId,
        @NotBlank(message = "Escribe un título.") @Size(min = 5, max = 120, message = "El título debe tener entre 5 y 120 caracteres.") String titulo,
        @NotBlank(message = "Describe la salida.") @Size(min = 30, max = 5000, message = "Describe la salida en al menos 30 caracteres.") String descripcion,
        @NotNull(message = "Elige la fecha y la hora.") Instant inicio,
        @NotNull @Min(value = 30, message = "Mínimo 30 minutos.") @Max(value = 4320, message = "Máximo 3 días.") Integer duracionMin,
        @NotNull @Min(value = 1, message = "Al menos 1 cupo.") @Max(value = 50, message = "Máximo 50 cupos.") Integer cuposTotales,
        @NotNull @DecimalMin(value = "0", message = "El precio no puede ser negativo.") @DecimalMax("99999") @Digits(integer = 5, fraction = 2) BigDecimal precioPen,
        @NotBlank(message = "Indica el punto de encuentro.") @Size(max = 300) String puntoEncuentro,
        @NotEmpty(message = "Elige al menos un idioma.") List<String> idiomas,
        @NotNull @Size(min = 1, max = 3, message = "Elige de 1 a 3 categorías.") List<String> categorias
) {}
