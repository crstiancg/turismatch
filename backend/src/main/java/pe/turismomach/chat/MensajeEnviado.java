package pe.turismomach.chat;

import java.util.UUID;

public record MensajeEnviado(UUID conversacionId, UUID mensajeId, UUID autorId, UUID destinatarioId, String ofertaTitulo) {}
