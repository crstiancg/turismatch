package pe.turismomach.ofertas.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** @param motivo lo leen los viajeros que se habían unido */
public record CancelarOfertaRequest(@NotBlank(message = "Cuéntales a los demás por qué cancelas.") @Size(max = 300) String motivo) {}
