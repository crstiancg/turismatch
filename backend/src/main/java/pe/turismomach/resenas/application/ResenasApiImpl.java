package pe.turismomach.resenas.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.resenas.ResenaInfo;
import pe.turismomach.resenas.ResenasApi;
import pe.turismomach.resenas.infrastructure.ResenaRepository;

import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
class ResenasApiImpl implements ResenasApi {

    private final ResenaRepository resenas;

    @Override
    @Transactional(readOnly = true)
    public Optional<ResenaInfo> resena(UUID resenaId) {
        return resenas.findById(resenaId).map(r -> new ResenaInfo(r.getId(), r.getAutorId(), r.getAnfitrionId(),
                r.getEstrellas(), r.getTexto(), r.isOculta()));
    }

    @Override
    @Transactional
    public void ocultar(UUID resenaId) {
        resenas.findById(resenaId).orElseThrow(() -> AppException.notFound("Reseña no encontrada.")).ocultar();
    }

    @Override
    @Transactional(readOnly = true)
    public long contarResenas() {
        return resenas.count();
    }
}
