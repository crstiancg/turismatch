package pe.turismomach.publicaciones.application;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import pe.turismomach.anfitriones.AnfitrionesApi;
import pe.turismomach.compartido.almacenamiento.AlmacenamientoArchivos;
import pe.turismomach.compartido.almacenamiento.ImagenSubida;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.transaccion.DespuesDelCommit;
import pe.turismomach.compartido.transaccion.SiSeRevierte;
import pe.turismomach.lugares.LugarResumen;
import pe.turismomach.lugares.LugaresApi;
import pe.turismomach.publicaciones.domain.Publicacion;
import pe.turismomach.publicaciones.domain.PublicacionFoto;
import pe.turismomach.publicaciones.dto.CrearPublicacionRequest;
import pe.turismomach.publicaciones.dto.EditarPublicacionRequest;
import pe.turismomach.publicaciones.dto.PortadaPublicacion;
import pe.turismomach.publicaciones.dto.PublicacionDetalle;
import pe.turismomach.publicaciones.infrastructure.PublicacionFotoRepository;
import pe.turismomach.publicaciones.infrastructure.PublicacionRepository;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/** Ver, compartir, editar y eliminar las publicaciones del perfil de un anfitrión. */
@Service
@RequiredArgsConstructor
public class PublicacionesService {

    private static final Sort MAS_NUEVAS_PRIMERO = Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"));

    private final PublicacionRepository publicaciones;
    private final PublicacionFotoRepository fotos;
    private final VistaPublicaciones vista;
    private final AnfitrionesApi anfitriones;
    private final LugaresApi lugares;
    private final AlmacenamientoArchivos archivos;

    /** Las de un anfitrión activo, de la más nueva a la más antigua (el desempate por id hace estable la paginación). */
    @Transactional(readOnly = true)
    public PageResponse<PublicacionDetalle> delAnfitrion(UUID anfitrionId, int pagina, int tamano) {
        if (!anfitriones.esAnfitrionActivo(anfitrionId)) {
            throw AppException.notFound("Este anfitrión no existe o ya no está disponible.");
        }
        PageRequest pr = PageRequest.of(Math.max(pagina, 0), Math.clamp(tamano, 1, 30), MAS_NUEVAS_PRIMERO);
        return vista.pagina(publicaciones.findByAnfitrionIdAndOcultaFalse(anfitrionId, pr));
    }

    /**
     * Las de todos los anfitriones, de la más nueva a la más antigua, para el inicio. Las de un anfitrión suspendido
     * se saltan.
     */
    @Transactional(readOnly = true)
    public PageResponse<PublicacionDetalle> recientes(int pagina, int tamano) {
        PageRequest pr = PageRequest.of(Math.max(pagina, 0), Math.clamp(tamano, 1, 30), MAS_NUEVAS_PRIMERO);
        return deActivos(publicaciones.findByOcultaFalse(pr));
    }

    /** «Para ti»: como {@link #recientes}, pero las de los anfitriones que la persona sigue suben. */
    @Transactional(readOnly = true)
    public PageResponse<PublicacionDetalle> paraTi(UUID cuentaId, int pagina, int tamano) {
        List<UUID> seguidos = anfitriones.seguidosPor(cuentaId);
        if (seguidos.isEmpty()) return recientes(pagina, tamano);
        return deActivos(publicaciones.paraTi(seguidos, PageRequest.of(Math.max(pagina, 0), Math.clamp(tamano, 1, 30))));
    }

    /** «Siguiendo»: solo las de los anfitriones que la persona sigue, de la más nueva a la más antigua. */
    @Transactional(readOnly = true)
    public PageResponse<PublicacionDetalle> siguiendo(UUID cuentaId, int pagina, int tamano) {
        List<UUID> seguidos = anfitriones.seguidosPor(cuentaId);
        PageRequest pr = PageRequest.of(Math.max(pagina, 0), Math.clamp(tamano, 1, 30), MAS_NUEVAS_PRIMERO);
        if (seguidos.isEmpty()) return vista.pagina(Page.empty(pr));
        return deActivos(publicaciones.findByAnfitrionIdInAndOcultaFalse(seguidos, pr));
    }

    /** Las 4 fotos más nuevas de cada anfitrión (una por publicación), para mostrar su trabajo en la búsqueda. */
    @Transactional(readOnly = true)
    public Map<UUID, List<PortadaPublicacion>> portadas(Collection<UUID> anfitrionIds) {
        if (anfitrionIds.isEmpty()) return Map.of();
        Map<UUID, List<PortadaPublicacion>> porAnfitrion = new LinkedHashMap<>();
        for (PublicacionRepository.Portada p : publicaciones.portadas(anfitrionIds)) {
            porAnfitrion.computeIfAbsent(p.getAnfitrionId(), k -> new ArrayList<>())
                    .add(new PortadaPublicacion(p.getPublicacionId(), archivos.urlPublica(p.getClave())));
        }
        return porAnfitrion;
    }

    /** Salta las de anfitriones suspendidos (la página puede venir con alguna menos; el total y "última" siguen bien). */
    private PageResponse<PublicacionDetalle> deActivos(Page<Publicacion> page) {
        Map<UUID, Boolean> activos = new HashMap<>();
        List<Publicacion> visibles = page.getContent().stream()
                .filter(p -> activos.computeIfAbsent(p.getAnfitrionId(), anfitriones::esAnfitrionActivo))
                .toList();
        return vista.pagina(new PageImpl<>(visibles, page.getPageable(), page.getTotalElements()));
    }

    @Transactional(readOnly = true)
    public PublicacionDetalle detalle(UUID id) {
        Publicacion p = visible(id);
        if (!anfitriones.esAnfitrionActivo(p.getAnfitrionId())) throw noEncontrada();
        return vista.una(p);
    }

    @Transactional
    public PublicacionDetalle crear(UUID anfitrionId, CrearPublicacionRequest req) {
        if (!anfitriones.esAnfitrionActivo(anfitrionId)) {
            throw AppException.forbidden("Solo los anfitriones verificados pueden publicar.");
        }
        List<MultipartFile> subidas = req.fotos().stream().filter(f -> f != null && !f.isEmpty()).toList();
        if (subidas.isEmpty()) throw AppException.badRequest("Elige al menos una foto.");
        // Se validan todas antes de guardar la primera: una foto inválida no deja archivos a medias.
        List<String> extensiones = subidas.stream().map(ImagenSubida::validar).toList();
        Publicacion p = publicaciones.save(new Publicacion(anfitrionId, req.texto(), lugarElegido(req.lugarId())));

        List<String> guardadas = new ArrayList<>();
        SiSeRevierte.ejecutar(() -> guardadas.forEach(archivos::eliminarPublico));
        for (int i = 0; i < subidas.size(); i++) {
            String clave = guardar(subidas.get(i), extensiones.get(i));
            guardadas.add(clave);
            fotos.save(new PublicacionFoto(p.getId(), clave, i));
        }
        return vista.una(p);
    }

    @Transactional
    public PublicacionDetalle editar(UUID anfitrionId, UUID id, EditarPublicacionRequest req) {
        Publicacion p = propia(anfitrionId, id);
        p.editar(req.texto(), lugarElegido(req.lugarId()));
        return vista.una(p);
    }

    @Transactional
    public void eliminar(UUID anfitrionId, UUID id) {
        Publicacion p = propia(anfitrionId, id);
        List<PublicacionFoto> suyas = fotos.findByPublicacionIdOrderByOrdenAsc(id);
        fotos.deleteAll(suyas);
        publicaciones.delete(p);
        // Los archivos se borran solo si el borrado quedó confirmado.
        DespuesDelCommit.ejecutar(() -> suyas.forEach(f -> archivos.eliminarPublico(f.getClave())));
    }

    /** Una oculta por la moderación no existe para nadie, ni para su autor. */
    private Publicacion visible(UUID id) {
        return publicaciones.findById(id).filter(p -> !p.isOculta()).orElseThrow(PublicacionesService::noEncontrada);
    }

    /** La propiedad se valida con el id de la sesión; una ajena responde 404 para no revelar que existe. */
    private Publicacion propia(UUID anfitrionId, UUID id) {
        Publicacion p = visible(id);
        if (!p.esDe(anfitrionId)) throw noEncontrada();
        return p;
    }

    private UUID lugarElegido(UUID lugarId) {
        if (lugarId == null) return null;
        return lugares.publicado(lugarId).map(LugarResumen::id)
                .orElseThrow(() -> AppException.badRequest("Elige un lugar del catálogo."));
    }

    private String guardar(MultipartFile archivo, String extension) {
        try (InputStream contenido = archivo.getInputStream()) {
            return archivos.guardarPublico("publicaciones", extension, ImagenSubida.contentType(extension), contenido, archivo.getSize());
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static AppException noEncontrada() {
        return AppException.notFound("Esta publicación ya no está disponible.");
    }
}
