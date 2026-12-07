package pe.turismomach.identidad.dto;

import java.time.Instant;

/** Access token (va en memoria en el frontend) y la cuenta. El refresh viaja en una cookie httpOnly. */
public record SesionResponse(String accessToken, Instant expiraEn, CuentaActual cuenta) {}
