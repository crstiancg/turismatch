package pe.turismomach.solicitudes.dto;

import org.jspecify.annotations.Nullable;
import pe.turismomach.identidad.PersonaResumen;
import pe.turismomach.ofertas.OfertaResumen;
import pe.turismomach.solicitudes.domain.EstadoSolicitud;

import java.time.Instant;
import java.util.UUID;

/** Una solicitud vista por el viajero ("Mis planes") o por el anfitrión (bandeja). */
public record SolicitudVista(UUID id, EstadoSolicitud estado, int personas, @Nullable String mensaje, @Nullable String motivo,
                             Instant creadaEn, @Nullable Instant respondidaEn, OfertaResumen oferta,
                             PersonaResumen viajero, PersonaResumen anfitrion) {}
