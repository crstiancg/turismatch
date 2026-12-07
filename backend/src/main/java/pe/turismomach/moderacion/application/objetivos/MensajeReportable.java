package pe.turismomach.moderacion.application.objetivos;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import pe.turismomach.chat.ChatApi;
import pe.turismomach.chat.MensajeInfo;
import pe.turismomach.moderacion.domain.AccionModeracion;
import pe.turismomach.moderacion.domain.TipoReporte;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
class MensajeReportable implements ObjetivoReportable {

    private final ChatApi chat;

    @Override
    public TipoReporte tipo() { return TipoReporte.MENSAJE; }

    @Override
    public Optional<String> contenido(UUID id) {
        return chat.mensaje(id).map(MensajeInfo::texto);
    }

    @Override
    public Optional<UUID> responsable(UUID id) {
        return chat.mensaje(id).map(MensajeInfo::autorId);
    }

    @Override
    public List<AccionModeracion> accionesPosibles() {
        return List.of(AccionModeracion.NINGUNA, AccionModeracion.OCULTAR_CONTENIDO, AccionModeracion.SUSPENDER_CUENTA);
    }

    @Override
    public void aplicar(AccionModeracion accion, UUID id, String motivo, UUID adminId) {
        if (accion == AccionModeracion.OCULTAR_CONTENIDO) chat.ocultarMensaje(id);
    }
}
