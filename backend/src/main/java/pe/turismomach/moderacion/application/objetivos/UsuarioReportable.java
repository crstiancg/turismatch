package pe.turismomach.moderacion.application.objetivos;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.moderacion.domain.AccionModeracion;
import pe.turismomach.moderacion.domain.TipoReporte;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
class UsuarioReportable implements ObjetivoReportable {

    private final IdentidadApi identidad;

    @Override
    public TipoReporte tipo() { return TipoReporte.USUARIO; }

    @Override
    public Optional<String> contenido(UUID id) {
        return identidad.email(id).map(e -> identidad.resumen(id).nombre());
    }

    @Override
    public Optional<UUID> responsable(UUID id) {
        return identidad.email(id).map(e -> id);
    }

    @Override
    public List<AccionModeracion> accionesPosibles() {
        return List.of(AccionModeracion.NINGUNA, AccionModeracion.SUSPENDER_CUENTA);
    }

    @Override
    public void aplicar(AccionModeracion accion, UUID id, String motivo, UUID adminId) {
        // Solo suspensión, que la aplica el servicio.
    }
}
