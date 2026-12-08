package pe.turismomach.publicaciones.application;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Component;
import pe.turismomach.compartido.almacenamiento.AlmacenamientoArchivos;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.identidad.PersonaResumen;
import pe.turismomach.lugares.LugarResumen;
import pe.turismomach.lugares.LugaresApi;
import pe.turismomach.publicaciones.domain.Publicacion;
import pe.turismomach.publicaciones.domain.PublicacionFoto;
import pe.turismomach.publicaciones.dto.FotoPublicacion;
import pe.turismomach.publicaciones.dto.PublicacionDetalle;
import pe.turismomach.publicaciones.infrastructure.PublicacionFotoRepository;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

/** Arma las publicaciones para el perfil y el visor. Fotos, lugares y personas se piden en lote (sin N+1). */
@Component
@RequiredArgsConstructor
class VistaPublicaciones {

    private final PublicacionFotoRepository fotos;
    private final LugaresApi lugares;
    private final IdentidadApi identidad;
    private final AlmacenamientoArchivos archivos;

    PageResponse<PublicacionDetalle> pagina(Page<Publicacion> page) {
        List<PublicacionDetalle> detalles = detalles(page.getContent());
        Map<UUID, PublicacionDetalle> porId = detalles.stream().collect(Collectors.toMap(PublicacionDetalle::id, d -> d));
        return PageResponse.of(page.map(p -> porId.get(p.getId())));
    }

    PublicacionDetalle una(Publicacion p) {
        return detalles(List.of(p)).getFirst();
    }

    private List<PublicacionDetalle> detalles(List<Publicacion> lista) {
        if (lista.isEmpty()) return List.of();
        Map<UUID, List<FotoPublicacion>> fotosPorPublicacion = fotos
                .findByPublicacionIdInOrderByOrdenAsc(lista.stream().map(Publicacion::getId).toList()).stream()
                .collect(Collectors.groupingBy(PublicacionFoto::getPublicacionId,
                        Collectors.mapping(f -> new FotoPublicacion(f.getId(), archivos.urlPublica(f.getClave())), Collectors.toList())));
        List<UUID> lugarIds = lista.stream().map(Publicacion::getLugarId).filter(Objects::nonNull).distinct().toList();
        Map<UUID, LugarResumen> lugaresPorId = lugarIds.isEmpty() ? Map.of() : lugares.resumenes(lugarIds);
        Map<UUID, PersonaResumen> personas = identidad.resumenes(lista.stream().map(Publicacion::getAnfitrionId).distinct().toList());
        return lista.stream().map(p -> new PublicacionDetalle(
                p.getId(),
                personas.getOrDefault(p.getAnfitrionId(), PersonaResumen.desconocida(p.getAnfitrionId())),
                p.getTexto(),
                p.getLugarId() == null ? null : lugaresPorId.get(p.getLugarId()),
                fotosPorPublicacion.getOrDefault(p.getId(), List.of()),
                p.getCreatedAt())).toList();
    }
}
