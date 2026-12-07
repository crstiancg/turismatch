package pe.turismomach.identidad;

import java.util.UUID;

public record CuentaSuspendida(UUID cuentaId, String motivo) {}
