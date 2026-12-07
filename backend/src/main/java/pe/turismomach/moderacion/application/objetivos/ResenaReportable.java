package pe.turismomach.moderacion.application.objetivos;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import pe.turismomach.moderacion.domain.AccionModeracion;
import pe.turismomach.moderacion.domain.TipoReporte;
import pe.turismomach.resenas.ResenaInfo;
import pe.turismomach.resenas.ResenasApi;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
class ResenaReportable implements ObjetivoReportable {

    private final ResenasApi resenas;

    @Override
    public TipoReporte tipo() { return TipoReporte.RESENA; }

    @Override
    public Optional<String> contenido(UUID id) {
        return resenas.resena(id).map(r -> r.estrellas() + "★ " + (r.texto() == null ? "" : r.texto()));
    }

    @Override
    public Optional<UUID> responsable(UUID id) {
        return resenas.resena(id).map(ResenaInfo::autorId);
    }

    @Override
    public List<AccionModeracion> accionesPosibles() {
        return List.of(AccionModeracion.NINGUNA, AccionModeracion.OCULTAR_CONTENIDO, AccionModeracion.SUSPENDER_CUENTA);
    }

    @Override
    public void aplicar(AccionModeracion accion, UUID id, String motivo, UUID adminId) {
        if (accion == AccionModeracion.OCULTAR_CONTENIDO) resenas.ocultar(id);
    }
}
