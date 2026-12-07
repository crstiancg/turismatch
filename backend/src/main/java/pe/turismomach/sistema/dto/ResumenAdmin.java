package pe.turismomach.sistema.dto;

import java.util.Map;

/** Cifras del tablero del admin. */
public record ResumenAdmin(long cuentas, long viajeros, long anfitriones, long admins, long verificacionesPendientes,
                           long lugaresPublicados, long ofertasProximas, Map<String, Long> solicitudesPorEstado,
                           long conversaciones, long resenas, long reportesPendientes) {}
