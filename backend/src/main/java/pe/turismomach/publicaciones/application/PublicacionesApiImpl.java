package pe.turismomach.publicaciones.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.compartido.almacenamiento.AlmacenamientoArchivos;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.publicaciones.PublicacionInfo;
import pe.turismomach.publicaciones.PublicacionesApi;
import pe.turismomach.publicaciones.infrastructure.PublicacionFotoRepository;
import pe.turismomach.publicaciones.infrastructure.PublicacionRepository;

import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
class PublicacionesApiImpl implements PublicacionesApi {

    private final PublicacionRepository publicaciones;
    private final PublicacionFotoRepository fotos;
    private final AlmacenamientoArchivos archivos;

    @Override
    @Transactional(readOnly = true)
    public Optional<PublicacionInfo> publicacion(UUID publicacionId) {
        return publicaciones.findById(publicacionId).map(p -> new PublicacionInfo(p.getId(), p.getAnfitrionId(), p.getTexto(),
                fotos.findByPublicacionIdOrderByOrdenAsc(p.getId()).stream().findFirst()
                        .map(f -> archivos.urlPublica(f.getClave())).orElse(null),
                p.isOculta()));
    }

    @Override
    @Transactional
    public void ocultar(UUID publicacionId) {
        publicaciones.findById(publicacionId).orElseThrow(() -> AppException.notFound("Publicación no encontrada.")).ocultar();
    }
}
