package pe.turismomach.moderacion.dto;

import org.jspecify.annotations.Nullable;
import pe.turismomach.identidad.PersonaResumen;
import pe.turismomach.moderacion.domain.AccionModeracion;
import pe.turismomach.moderacion.domain.EstadoReporte;
import pe.turismomach.moderacion.domain.MotivoReporte;
import pe.turismomach.moderacion.domain.TipoReporte;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Un reporte en la cola del admin.
 *
 * @param contenido        vista previa de lo reportado (texto del mensaje o reseña, título de la oferta, nombre)
 * @param fotoUrl          foto de lo reportado, si la tiene (la portada de una publicación)
 * @param responsable      quién es responsable del contenido (a quién se suspendería)
 * @param accionesPosibles acciones que aplican a este tipo
 * @param reportesDelMismo cuántos reportes pendientes hay sobre el mismo objeto
 */
public record ReporteAdmin(UUID id, TipoReporte tipo, UUID objetivoId, MotivoReporte motivo, @Nullable String detalle,
                           EstadoReporte estado, PersonaResumen reportante, @Nullable String contenido, @Nullable String fotoUrl,
                           @Nullable PersonaResumen responsable, List<AccionModeracion> accionesPosibles,
                           long reportesDelMismo, Instant creadoEn, @Nullable AccionModeracion accion,
                           @Nullable String notaAdmin, @Nullable Instant resueltoEn) {}
