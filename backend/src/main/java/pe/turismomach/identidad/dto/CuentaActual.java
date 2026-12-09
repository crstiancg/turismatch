package pe.turismomach.identidad.dto;

import org.jspecify.annotations.Nullable;

import java.util.List;
import java.util.UUID;

/**
 * La persona con sesión: lo que el frontend necesita para el menú y para mostrar u ocultar acciones.
 *
 * @param bienvenidaPendiente true si aún no respondió las preguntas de bienvenida (de dónde es y qué le gusta)
 */
public record CuentaActual(UUID id, String email, String nombre, @Nullable String fotoUrl,
                           List<String> roles, List<String> permisos, boolean bienvenidaPendiente) {}
