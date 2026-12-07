package pe.turismomach.solicitudes.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.ofertas.OfertasApi;
import pe.turismomach.solicitudes.DatosSolicitud;
import pe.turismomach.solicitudes.SolicitudInfo;
import pe.turismomach.solicitudes.SolicitudesApi;
import pe.turismomach.solicitudes.domain.EstadoSolicitud;
import pe.turismomach.solicitudes.infrastructure.SolicitudRepository;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
class SolicitudesApiImpl implements SolicitudesApi {

    private final SolicitudRepository solicitudes;
    private final OfertasApi ofertas;

    @Override
    @Transactional(readOnly = true)
    public Optional<SolicitudInfo> info(UUID solicitudId) {
        return solicitudes.findById(solicitudId).map(s -> new SolicitudInfo(
                new DatosSolicitud(s.getId(), s.getOfertaId(),
                        ofertas.resumen(s.getOfertaId()).map(o -> o.titulo()).orElse(""), s.getViajeroId(), s.getAnfitrionId()),
                s.getEstado().name()));
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Long> contarPorEstado() {
        Map<String, Long> conteo = new LinkedHashMap<>();
        for (EstadoSolicitud e : EstadoSolicitud.values()) conteo.put(e.name(), 0L);
        for (Object[] fila : solicitudes.contarPorEstado()) conteo.put(((EstadoSolicitud) fila[0]).name(), (Long) fila[1]);
        return conteo;
    }
}
