package pe.turismomach.anfitriones.dto;

import org.jspecify.annotations.Nullable;
import pe.turismomach.anfitriones.domain.EstadoVerificacion;
import pe.turismomach.identidad.PersonaResumen;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** Una solicitud en la cola del admin. Los documentos se piden aparte (streaming privado). */
public record VerificacionAdmin(UUID id, PersonaResumen persona, @Nullable String email, String motivo, String presentacion,
                                List<String> idiomas, EstadoVerificacion estado, @Nullable String observacion,
                                Instant enviadaEn, @Nullable Instant revisadaEn, boolean documentosDisponibles) {}
