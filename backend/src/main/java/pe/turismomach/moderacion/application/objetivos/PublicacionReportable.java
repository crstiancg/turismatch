package pe.turismomach.moderacion.application.objetivos;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import pe.turismomach.moderacion.domain.AccionModeracion;
import pe.turismomach.moderacion.domain.TipoReporte;
import pe.turismomach.publicaciones.PublicacionInfo;
import pe.turismomach.publicaciones.PublicacionesApi;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Una publicación del perfil de un anfitrión: lo que importa revisar es la foto, por eso trae su portada. */
@Component
@RequiredArgsConstructor
class PublicacionReportable implements ObjetivoReportable {

    private final PublicacionesApi publicaciones;

    @Override
    public TipoReporte tipo() { return TipoReporte.PUBLICACION; }

    @Override
    public Optional<String> contenido(UUID id) {
        return publicaciones.publicacion(id).map(p -> p.texto() == null ? "(Publicación sin texto)" : p.texto());
    }

    @Override
    public Optional<String> foto(UUID id) {
        return publicaciones.publicacion(id).map(PublicacionInfo::portadaUrl);
    }

    @Override
    public Optional<UUID> responsable(UUID id) {
        return publicaciones.publicacion(id).map(PublicacionInfo::anfitrionId);
    }

    @Override
    public List<AccionModeracion> accionesPosibles() {
        return List.of(AccionModeracion.NINGUNA, AccionModeracion.OCULTAR_CONTENIDO, AccionModeracion.SUSPENDER_CUENTA);
    }

    @Override
    public void aplicar(AccionModeracion accion, UUID id, String motivo, UUID adminId) {
        if (accion == AccionModeracion.OCULTAR_CONTENIDO) publicaciones.ocultar(id);
    }
}
