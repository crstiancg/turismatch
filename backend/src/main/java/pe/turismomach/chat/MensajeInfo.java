package pe.turismomach.chat;

import java.time.Instant;
import java.util.UUID;

/** Un mensaje tal como lo ve la moderación (incluye el texto aunque esté oculto). */
public record MensajeInfo(UUID id, UUID conversacionId, UUID autorId, String texto, boolean oculto, Instant enviadoEn) {}
