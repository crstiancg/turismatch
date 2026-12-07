package pe.turismomach.chat.dto;

import java.time.Instant;
import java.util.UUID;

/** Mensaje visible. Lo mismo se empuja por WebSocket a {@code /user/queue/mensajes}. */
public record MensajeDto(UUID id, UUID conversacionId, UUID autorId, String texto, Instant enviadoEn) {}
