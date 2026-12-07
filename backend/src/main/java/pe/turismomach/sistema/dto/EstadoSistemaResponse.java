package pe.turismomach.sistema.dto;

import java.time.Instant;

public record EstadoSistemaResponse(
        String aplicacion,
        String version,
        String perfil,
        Instant hora,
        Componente baseDatos,
        Componente almacenamiento
) {
    public record Componente(boolean disponible, String detalle) {}
}
