package pe.turismomach.anfitriones.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.anfitriones.dto.EstadoSeguir;
import pe.turismomach.anfitriones.infrastructure.AnfitrionRepository;
import pe.turismomach.anfitriones.infrastructure.Seguidores;
import pe.turismomach.compartido.exception.AppException;

import java.util.List;
import java.util.UUID;

/** Seguir a un anfitrión para ver primero lo suyo en el inicio. */
@Service
@RequiredArgsConstructor
public class SeguirService {

    private final AnfitrionRepository anfitriones;
    private final Seguidores seguidores;

    @Transactional
    public EstadoSeguir seguir(UUID cuentaId, UUID anfitrionId) {
        if (cuentaId.equals(anfitrionId)) throw AppException.badRequest("No puedes seguirte a ti mismo.");
        if (!anfitriones.existsByCuentaIdAndActivoTrue(anfitrionId)) {
            throw AppException.notFound("Este anfitrión no existe o ya no está disponible.");
        }
        seguidores.seguir(anfitrionId, cuentaId);
        return estado(cuentaId, anfitrionId);
    }

    /** Dejar de seguir a alguien que no sigues no es un error: el resultado es el mismo. */
    @Transactional
    public EstadoSeguir dejar(UUID cuentaId, UUID anfitrionId) {
        seguidores.dejar(anfitrionId, cuentaId);
        return estado(cuentaId, anfitrionId);
    }

    private EstadoSeguir estado(UUID cuentaId, UUID anfitrionId) {
        long cuantos = seguidores.contar(List.of(anfitrionId)).getOrDefault(anfitrionId, 0L);
        return new EstadoSeguir(seguidores.sigue(anfitrionId, cuentaId), cuantos);
    }
}
