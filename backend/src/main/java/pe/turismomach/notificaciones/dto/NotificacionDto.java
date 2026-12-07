package pe.turismomach.notificaciones.dto;

import org.jspecify.annotations.Nullable;
import pe.turismomach.notificaciones.domain.TipoNotificacion;

import java.time.Instant;
import java.util.UUID;

public record NotificacionDto(UUID id, TipoNotificacion tipo, @Nullable UUID referenciaId, @Nullable String contexto,
                              boolean leida, Instant creadaEn) {}
