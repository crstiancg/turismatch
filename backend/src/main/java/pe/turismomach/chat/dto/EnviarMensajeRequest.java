package pe.turismomach.chat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EnviarMensajeRequest(@NotBlank(message = "Escribe un mensaje.") @Size(max = 2000, message = "Máximo 2000 caracteres.") String texto) {}
