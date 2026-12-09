package pe.turismomach.solicitudes.dto;

import org.jspecify.annotations.Nullable;

import java.util.List;

/**
 * Quiénes van a una salida (sus solicitudes aceptadas o ya completadas) y, si la persona que pregunta ya pidió
 * unirse, cómo va su pedido. Es lo que muestra el detalle de la salida para que nadie sienta que va solo.
 *
 * @param van      cada persona con cuántos lleva, en el orden en que se sumaron
 * @param personas total de lugares ocupados (la suma de {@code van})
 * @param mia      la última solicitud de quien pregunta a esta salida, si tiene una
 */
public record GrupoSalida(List<IntegranteSalida> van, int personas, @Nullable MiSolicitudEnSalida mia) {}
