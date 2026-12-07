package pe.turismomach.anfitriones.dto;

import org.jspecify.annotations.Nullable;
import pe.turismomach.anfitriones.domain.EstadoVerificacion;

import java.time.Instant;
import java.util.UUID;

public record MiSolicitud(UUID id, EstadoVerificacion estado, @Nullable String observacion, Instant enviadaEn,
                          @Nullable Instant revisadaEn) {}
