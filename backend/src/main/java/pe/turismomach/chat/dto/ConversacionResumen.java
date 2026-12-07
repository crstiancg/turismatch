package pe.turismomach.chat.dto;

import org.jspecify.annotations.Nullable;
import pe.turismomach.identidad.PersonaResumen;

import java.time.Instant;
import java.util.UUID;

/** Una fila de la bandeja de mensajes. */
public record ConversacionResumen(UUID id, UUID solicitudId, String ofertaTitulo, PersonaResumen otraPersona,
                                  boolean soyAnfitrion, @Nullable MensajeDto ultimoMensaje, long noLeidos,
                                  Instant creadaEn) {}
