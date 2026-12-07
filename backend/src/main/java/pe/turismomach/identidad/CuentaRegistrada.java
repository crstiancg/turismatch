package pe.turismomach.identidad;

import java.util.UUID;

/** Se creó una cuenta nueva (con rol VIAJERO). */
public record CuentaRegistrada(UUID cuentaId, String nombre) {}
