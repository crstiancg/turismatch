package pe.turismomach.anfitriones.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.anfitriones.AnfitrionesApi;
import pe.turismomach.anfitriones.domain.EstadoVerificacion;
import pe.turismomach.anfitriones.infrastructure.AnfitrionRepository;
import pe.turismomach.anfitriones.infrastructure.Seguidores;
import pe.turismomach.anfitriones.infrastructure.SolicitudVerificacionRepository;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
class AnfitrionesApiImpl implements AnfitrionesApi {

    private final AnfitrionRepository anfitriones;
    private final SolicitudVerificacionRepository solicitudes;
    private final Seguidores seguidores;

    @Override
    @Transactional(readOnly = true)
    public boolean esAnfitrionActivo(UUID cuentaId) {
        return anfitriones.existsByCuentaIdAndActivoTrue(cuentaId);
    }

    @Override
    @Transactional(readOnly = true)
    public long contarAnfitriones() {
        return anfitriones.countByActivoTrue();
    }

    @Override
    @Transactional(readOnly = true)
    public List<UUID> seguidosPor(UUID cuentaId) {
        return seguidores.seguidosPor(cuentaId);
    }

    @Override
    @Transactional(readOnly = true)
    public long contarVerificacionesPendientes() {
        return solicitudes.countByEstado(EstadoVerificacion.PENDIENTE);
    }
}
