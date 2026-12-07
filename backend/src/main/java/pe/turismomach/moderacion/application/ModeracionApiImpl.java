package pe.turismomach.moderacion.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import pe.turismomach.moderacion.ModeracionApi;

@Service
@RequiredArgsConstructor
class ModeracionApiImpl implements ModeracionApi {

    private final ModeracionService service;

    @Override
    public long contarReportesPendientes() {
        return service.pendientes();
    }
}
