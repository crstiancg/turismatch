package pe.turismomach.anfitriones.dto;

import org.jspecify.annotations.Nullable;
import pe.turismomach.anfitriones.domain.EstadoVerificacion;
import pe.turismomach.identidad.PersonaResumen;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Una solicitud en la cola del admin. Los documentos se piden aparte (streaming privado).
 *
 * @param datos null en las solicitudes anteriores a que se pidieran los datos personales (V17)
 */
public record VerificacionAdmin(UUID id, PersonaResumen persona, @Nullable String email, @Nullable DatosSolicitante datos,
                                List<String> categorias, String motivo, String presentacion, List<String> idiomas,
                                EstadoVerificacion estado, @Nullable String observacion, Instant enviadaEn,
                                @Nullable Instant revisadaEn, boolean documentosDisponibles) {}
