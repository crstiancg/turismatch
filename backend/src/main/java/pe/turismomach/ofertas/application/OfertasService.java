package pe.turismomach.ofertas.application;

import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import pe.turismomach.anfitriones.AnfitrionesApi;
import pe.turismomach.categorias.CategoriasApi;
import pe.turismomach.compartido.almacenamiento.AlmacenamientoArchivos;
import pe.turismomach.compartido.almacenamiento.ImagenSubida;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.texto.Idiomas;
import pe.turismomach.identidad.GustosDePersona;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.lugares.LugaresApi;
import pe.turismomach.ofertas.OfertaCancelada;
import pe.turismomach.ofertas.domain.EstadoOferta;
import pe.turismomach.ofertas.domain.Oferta;
import pe.turismomach.ofertas.domain.OfertaFoto;
import pe.turismomach.ofertas.dto.GuardarOfertaRequest;
import pe.turismomach.ofertas.dto.OfertaDetalle;
import pe.turismomach.ofertas.dto.OfertaTarjeta;
import pe.turismomach.ofertas.infrastructure.OfertaFotoRepository;
import pe.turismomach.ofertas.infrastructure.OfertaRepository;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Set;
import java.util.UUID;

/** Publicar y gestionar ofertas (anfitrión) y el catálogo público de ofertas. */
@Service
@RequiredArgsConstructor
public class OfertasService {

    private static final int MAXIMO_FOTOS = 6;
    /** Una salida "pronto" suma en "Para ti": mejor algo de este par de semanas que algo de dentro de meses. */
    private static final Duration PRONTO = Duration.ofDays(14);
    private static final UUID NINGUN_LUGAR = new UUID(0, 0);

    private final OfertaRepository ofertas;
    private final OfertaFotoRepository fotos;
    private final LugaresApi lugares;
    private final AnfitrionesApi anfitriones;
    private final CategoriasApi categorias;
    private final IdentidadApi identidad;
    private final AlmacenamientoArchivos archivos;
    private final VistaOfertas vista;
    private final ApplicationEventPublisher eventos;

    public record Busqueda(String lugar, String region, String categoria, UUID anfitrion, Instant desde, Instant hasta, Double lat, Double lng, Double radioKm) {}

    // ───────────── Catálogo público ─────────────

    @Transactional(readOnly = true)
    public PageResponse<OfertaTarjeta> buscar(Busqueda b, int pagina, int tamano) {
        Instant ahora = Instant.now();
        List<Specification<Oferta>> filtros = new ArrayList<>();
        filtros.add((r, q, cb) -> cb.equal(r.get("estado"), EstadoOferta.PUBLICADA));
        Instant desde = b.desde() != null && b.desde().isAfter(ahora) ? b.desde() : ahora;
        filtros.add((r, q, cb) -> cb.greaterThan(r.get("inicio"), desde));
        if (b.hasta() != null) filtros.add((r, q, cb) -> cb.lessThan(r.get("inicio"), b.hasta()));
        if (b.lugar() != null && !b.lugar().isBlank()) {
            UUID lugarId = lugares.idPorSlug(b.lugar()).orElseThrow(() -> AppException.notFound("No encontramos ese lugar."));
            filtros.add((r, q, cb) -> cb.equal(r.get("lugarId"), lugarId));
        }
        if (b.region() != null && !b.region().isBlank()) {
            List<UUID> deLaRegion = lugares.idsEnRegion(b.region());
            if (deLaRegion.isEmpty()) return PageResponse.of(org.springframework.data.domain.Page.empty());
            filtros.add((r, q, cb) -> r.get("lugarId").in(deLaRegion));
        }
        if (b.categoria() != null && !b.categoria().isBlank()) {
            filtros.add((r, q, cb) -> cb.isMember(b.categoria(), r.<java.util.Collection<String>>get("categorias")));
        }
        if (b.anfitrion() != null) filtros.add((r, q, cb) -> cb.equal(r.get("anfitrionId"), b.anfitrion()));
        if ((b.lat() == null) != (b.lng() == null)) throw AppException.badRequest("Para buscar cerca envía latitud y longitud.");
        if (b.lat() != null) {
            List<UUID> cerca = lugares.idsCerca(b.lat(), b.lng(), b.radioKm() == null ? 50 : Math.clamp(b.radioKm(), 1, 500));
            if (cerca.isEmpty()) return PageResponse.of(org.springframework.data.domain.Page.empty());
            filtros.add((r, q, cb) -> r.get("lugarId").in(cerca));
        }
        var pr = PageRequest.of(Math.max(pagina, 0), Math.clamp(tamano, 1, 50), Sort.by("inicio").and(Sort.by("id")));
        return vista.tarjetas(ofertas.findAll(Specification.allOf(filtros), pr));
    }

    /**
     * "Para ti": las próximas salidas, primero las de los anfitriones que sigue, luego las que van con lo que
     * le gusta a la persona y las de su región.
     * Ver {@link OfertaRepository#paraTi} para el puntaje.
     */
    @Transactional(readOnly = true)
    public PageResponse<OfertaTarjeta> paraTi(UUID cuentaId, int pagina, int tamano) {
        GustosDePersona gustos = identidad.gustos(cuentaId);
        List<UUID> cercaDeCasa = gustos.region() == null ? List.of() : lugares.idsEnRegion(gustos.region());
        Instant ahora = Instant.now();
        var pr = PageRequest.of(Math.max(pagina, 0), Math.clamp(tamano, 1, 50));
        return vista.tarjetas(ofertas.paraTi(ahora, ahora.plus(PRONTO), noVacia(gustos.intereses(), ""),
                noVacia(cercaDeCasa, NINGUN_LUGAR), noVacia(anfitriones.seguidosPor(cuentaId), NINGUN_LUGAR), pr));
    }

    /** «Siguiendo»: las próximas salidas de los anfitriones que la persona sigue, de la más cercana en fecha. */
    @Transactional(readOnly = true)
    public PageResponse<OfertaTarjeta> siguiendo(UUID cuentaId, int pagina, int tamano) {
        List<UUID> seguidos = anfitriones.seguidosPor(cuentaId);
        var pr = PageRequest.of(Math.max(pagina, 0), Math.clamp(tamano, 1, 50), Sort.by("inicio").and(Sort.by("id")));
        if (seguidos.isEmpty()) return PageResponse.of(org.springframework.data.domain.Page.empty(pr));
        return vista.tarjetas(ofertas.findByEstadoAndInicioAfterAndAnfitrionIdIn(EstadoOferta.PUBLICADA, Instant.now(), seguidos, pr));
    }

    /** Detalle público: publicadas o canceladas (para que quien se había unido vea el motivo). Nunca borradores ajenos. */
    @Transactional(readOnly = true)
    public OfertaDetalle detalle(UUID id, UUID quienPregunta) {
        Oferta o = oferta(id);
        if (o.getEstado() == EstadoOferta.BORRADOR && !o.esDe(quienPregunta)) throw AppException.notFound("Oferta no encontrada.");
        return vista.detalle(o);
    }

    // ───────────── Anfitrión ─────────────

    @Transactional(readOnly = true)
    public PageResponse<OfertaTarjeta> mias(UUID anfitrionId, int pagina, int tamano) {
        var pr = PageRequest.of(Math.max(pagina, 0), Math.clamp(tamano, 1, 50), Sort.by("inicio").descending().and(Sort.by("id")));
        return vista.tarjetas(ofertas.findByAnfitrionId(anfitrionId, pr));
    }

    @Transactional
    public OfertaDetalle crear(UUID anfitrionId, GuardarOfertaRequest req) {
        if (!anfitriones.esAnfitrionActivo(anfitrionId)) {
            throw AppException.forbidden("Para publicar ofertas necesitas ser anfitrión verificado.");
        }
        return vista.detalle(ofertas.save(new Oferta(anfitrionId, datos(req, Set.of()))));
    }

    @Transactional
    public OfertaDetalle actualizar(UUID anfitrionId, UUID id, GuardarOfertaRequest req) {
        Oferta o = propia(anfitrionId, id);
        o.actualizar(datos(req, o.getCategorias()), Instant.now());
        return vista.detalle(o);
    }

    @Transactional
    public OfertaDetalle publicar(UUID anfitrionId, UUID id) {
        Oferta o = propia(anfitrionId, id);
        if (lugares.publicado(o.getLugarId()).isEmpty()) throw AppException.conflict("El lugar de esta oferta ya no está disponible.");
        o.publicar(Instant.now());
        return vista.detalle(o);
    }

    @Transactional
    public OfertaDetalle cancelar(UUID anfitrionId, UUID id, String motivo) {
        Oferta o = propia(anfitrionId, id);
        o.cancelar(motivo, Instant.now());
        eventos.publishEvent(new OfertaCancelada(o.getId(), o.getAnfitrionId(), o.getTitulo(), o.getMotivoCancelacion()));
        return vista.detalle(o);
    }

    @Transactional
    public OfertaDetalle agregarFoto(UUID anfitrionId, UUID id, MultipartFile archivo) {
        Oferta o = propia(anfitrionId, id);
        int cantidad = fotos.countByOfertaId(id);
        if (cantidad >= MAXIMO_FOTOS) throw AppException.badRequest("Una oferta puede tener hasta " + MAXIMO_FOTOS + " fotos.");
        String extension = ImagenSubida.validar(archivo);
        try {
            String clave = archivos.guardarPublico("ofertas", extension, ImagenSubida.contentType(extension),
                    archivo.getInputStream(), archivo.getSize());
            fotos.save(new OfertaFoto(id, clave, cantidad));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        return vista.detalle(o);
    }

    @Transactional
    public OfertaDetalle eliminarFoto(UUID anfitrionId, UUID id, UUID fotoId) {
        Oferta o = propia(anfitrionId, id);
        OfertaFoto foto = fotos.findById(fotoId).filter(f -> f.getOfertaId().equals(id))
                .orElseThrow(() -> AppException.notFound("Foto no encontrada."));
        fotos.delete(foto);
        archivos.eliminarPublico(foto.getClave());
        return vista.detalle(o);
    }

    private Oferta.Datos datos(GuardarOfertaRequest r, Collection<String> categoriasActuales) {
        if (lugares.publicado(r.lugarId()).isEmpty()) throw AppException.badRequest("Elige un lugar del catálogo.");
        List<String> idiomas = Idiomas.normalizar(r.idiomas());
        if (idiomas.isEmpty()) throw AppException.badRequest("Elige al menos un idioma válido.");
        List<String> categoriasElegidas = categorias.validar(r.categorias(), categoriasActuales);
        if (categoriasElegidas.isEmpty()) throw AppException.badRequest("Elige de 1 a 3 categorías.");
        return new Oferta.Datos(r.lugarId(), r.titulo(), r.descripcion(), r.inicio(), r.duracionMin(), r.cuposTotales(),
                r.precioPen(), r.puntoEncuentro(), idiomas, categoriasElegidas);
    }

    /** `in ()` no es SQL válido: una lista vacía se reemplaza por un valor que nunca coincide. */
    private static <T> List<T> noVacia(List<T> lista, T centinela) {
        return lista.isEmpty() ? List.of(centinela) : lista;
    }

    /** La propiedad se valida con el id de la sesión: un anfitrión nunca toca ofertas ajenas. */
    private Oferta propia(UUID anfitrionId, UUID id) {
        Oferta o = oferta(id);
        if (!o.esDe(anfitrionId)) throw AppException.notFound("Oferta no encontrada.");
        return o;
    }

    private Oferta oferta(UUID id) {
        return ofertas.findById(id).orElseThrow(() -> AppException.notFound("Oferta no encontrada."));
    }
}
