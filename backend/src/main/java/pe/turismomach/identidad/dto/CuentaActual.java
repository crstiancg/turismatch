package pe.turismomach.identidad.dto;

import org.jspecify.annotations.Nullable;

import java.util.List;
import java.util.UUID;

/** La persona con sesión: lo que el frontend necesita para el menú y para mostrar u ocultar acciones. */
public record CuentaActual(UUID id, String email, String nombre, @Nullable String fotoUrl,
                           List<String> roles, List<String> permisos) {}
