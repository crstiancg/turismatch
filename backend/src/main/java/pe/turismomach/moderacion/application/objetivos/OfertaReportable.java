package pe.turismomach.moderacion.application.objetivos;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import pe.turismomach.moderacion.domain.AccionModeracion;
import pe.turismomach.moderacion.domain.TipoReporte;
import pe.turismomach.ofertas.OfertaResumen;
import pe.turismomach.ofertas.OfertasApi;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
class OfertaReportable implements ObjetivoReportable {

    private final OfertasApi ofertas;

    @Override
    public TipoReporte tipo() { return TipoReporte.OFERTA; }

    @Override
    public Optional<String> contenido(UUID id) {
        return ofertas.resumen(id).map(OfertaResumen::titulo);
    }

    @Override
    public Optional<UUID> responsable(UUID id) {
        return ofertas.resumen(id).map(OfertaResumen::anfitrionId);
    }

    @Override
    public List<AccionModeracion> accionesPosibles() {
        return List.of(AccionModeracion.NINGUNA, AccionModeracion.CANCELAR_OFERTA, AccionModeracion.SUSPENDER_CUENTA);
    }

    @Override
    public void aplicar(AccionModeracion accion, UUID id, String motivo, UUID adminId) {
        if (accion == AccionModeracion.CANCELAR_OFERTA) ofertas.cancelarPorModeracion(id, motivo, adminId);
    }
}
