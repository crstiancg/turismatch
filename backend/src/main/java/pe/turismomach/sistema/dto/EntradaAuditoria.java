package pe.turismomach.sistema.dto;

import org.jspecify.annotations.Nullable;
import pe.turismomach.identidad.PersonaResumen;

import java.time.Instant;
import java.util.UUID;

public record EntradaAuditoria(UUID id, @Nullable PersonaResumen actor, String accion, String objetivoTipo,
                               String objetivoId, @Nullable String detalle, Instant fecha) {}
