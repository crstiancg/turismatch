package pe.turismomach.solicitudes.dto;

import pe.turismomach.solicitudes.domain.EstadoSolicitud;

import java.util.UUID;

/** Cómo va el pedido de quien mira la salida: así, al volver a la página, ve "ya pediste" y no el formulario. */
public record MiSolicitudEnSalida(UUID id, EstadoSolicitud estado, int personas) {}
