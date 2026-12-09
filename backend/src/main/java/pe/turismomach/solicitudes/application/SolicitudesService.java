package pe.turismomach.solicitudes.application;

import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.modulith.events.ApplicationModuleListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.identidad.PersonaResumen;
import pe.turismomach.ofertas.OfertaCancelada;
import pe.turismomach.ofertas.OfertaResumen;
import pe.turismomach.ofertas.OfertasApi;
import pe.turismomach.solicitudes.DatosSolicitud;
import pe.turismomach.solicitudes.SolicitudAceptada;
import pe.turismomach.solicitudes.SolicitudCancelada;
import pe.turismomach.solicitudes.SolicitudCompletada;
import pe.turismomach.solicitudes.SolicitudCreada;
import pe.turismomach.solicitudes.SolicitudRechazada;
import pe.turismomach.solicitudes.domain.EstadoSolicitud;
import pe.turismomach.solicitudes.domain.Solicitud;
import pe.turismomach.solicitudes.dto.CrearSolicitudRequest;
import pe.turismomach.solicitudes.dto.GrupoSalida;
import pe.turismomach.solicitudes.dto.IntegranteSalida;
import pe.turismomach.solicitudes.dto.MiSolicitudEnSalida;
import pe.turismomach.solicitudes.dto.SolicitudVista;
import pe.turismomach.solicitudes.infrastructure.SolicitudRepository;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/** Pedir unirse a una oferta, responder, cancelar y completar. */
@Service
@RequiredArgsConstructor
public class SolicitudesService {

    private static final Set<EstadoSolicitud> VIVAS = Set.of(EstadoSolicitud.PENDIENTE, EstadoSolicitud.ACEPTADA);
    /** Quienes ocupan un lugar en la salida: aceptados y, si ya pasó, los que fueron. */
    private static final Set<EstadoSolicitud> DENTRO = Set.of(EstadoSolicitud.ACEPTADA, EstadoSolicitud.COMPLETADA);

    private final SolicitudRepository solicitudes;
    private final OfertasApi ofertas;
    private final IdentidadApi identidad;
    private final ApplicationEventPublisher eventos;

    // ───────────── Viajero ─────────────

    @Transactional
    public SolicitudVista crear(UUID viajeroId, CrearSolicitudRequest req) {
        OfertaResumen oferta = ofertas.resumen(req.ofertaId())
                .filter(o -> "PUBLICADA".equals(o.estado()) && o.inicio().isAfter(Instant.now()))
                .orElseThrow(() -> AppException.conflict("Esta oferta ya no recibe solicitudes."));
        if (oferta.anfitrionId().equals(viajeroId)) throw AppException.badRequest("No puedes unirte a tu propia oferta.");
        if (req.personas() > oferta.cuposDisponibles()) {
            throw AppException.conflict(oferta.cuposDisponibles() == 0 ? "No quedan cupos en esta oferta."
                    : "Solo quedan " + oferta.cuposDisponibles() + " cupos.");
        }
        if (solicitudes.existsByOfertaIdAndViajeroIdAndEstadoIn(oferta.id(), viajeroId, VIVAS)) {
            throw AppException.conflict("Ya pediste unirte a esta oferta.");
        }
        Solicitud s = solicitudes.save(new Solicitud(oferta.id(), viajeroId, oferta.anfitrionId(), req.personas(), req.mensaje()));
        eventos.publishEvent(new SolicitudCreada(datos(s, oferta)));
        return vista(s, oferta);
    }

    @Transactional(readOnly = true)
    public PageResponse<SolicitudVista> mias(UUID viajeroId, List<EstadoSolicitud> estados, int pagina, int tamano) {
        Pageable pr = pagina(pagina, tamano);
        return vistas(estados == null || estados.isEmpty() ? solicitudes.findByViajeroId(viajeroId, pr)
                : solicitudes.findByViajeroIdAndEstadoIn(viajeroId, estados, pr));
    }

    @Transactional
    public SolicitudVista cancelar(UUID viajeroId, UUID id, String motivo) {
        Solicitud s = solicitud(id);
        if (!s.esDelViajero(viajeroId)) throw AppException.notFound("Solicitud no encontrada.");
        OfertaResumen oferta = oferta(s);
        if (!oferta.inicio().isAfter(Instant.now())) throw AppException.conflict("La experiencia ya empezó: no se puede cancelar.");
        if (s.cancelar(motivo == null || motivo.isBlank() ? null : motivo.trim())) ofertas.liberarCupos(s.getOfertaId(), s.getPersonas());
        eventos.publishEvent(new SolicitudCancelada(datos(s, oferta), false, s.getMotivo() == null ? "" : s.getMotivo()));
        return vista(s, oferta);
    }

    // ───────────── Anfitrión ─────────────

    @Transactional(readOnly = true)
    public PageResponse<SolicitudVista> recibidas(UUID anfitrionId, List<EstadoSolicitud> estados, int pagina, int tamano) {
        Pageable pr = pagina(pagina, tamano);
        return vistas(estados == null || estados.isEmpty() ? solicitudes.findByAnfitrionId(anfitrionId, pr)
                : solicitudes.findByAnfitrionIdAndEstadoIn(anfitrionId, estados, pr));
    }

    /** Aceptar reserva los cupos en ese momento, de forma atómica. Si ya no alcanzan, no acepta. */
    @Transactional
    public SolicitudVista aceptar(UUID anfitrionId, UUID id) {
        Solicitud s = delAnfitrion(anfitrionId, id);
        s.aceptar();
        if (!ofertas.reservarCupos(s.getOfertaId(), s.getPersonas())) {
            throw AppException.conflict("Ya no hay cupos suficientes o la oferta ya no está activa.");
        }
        OfertaResumen oferta = oferta(s);
        eventos.publishEvent(new SolicitudAceptada(datos(s, oferta)));
        return vista(s, oferta);
    }

    @Transactional
    public SolicitudVista rechazar(UUID anfitrionId, UUID id, String motivo) {
        Solicitud s = delAnfitrion(anfitrionId, id);
        s.rechazar(motivo);
        OfertaResumen oferta = oferta(s);
        eventos.publishEvent(new SolicitudRechazada(datos(s, oferta)));
        return vista(s, oferta);
    }

    /** El anfitrión confirma que la experiencia ocurrió (habilita la reseña). Solo después de la hora de inicio. */
    @Transactional
    public SolicitudVista completar(UUID anfitrionId, UUID id) {
        Solicitud s = delAnfitrion(anfitrionId, id);
        OfertaResumen oferta = oferta(s);
        if (oferta.inicio().isAfter(Instant.now())) throw AppException.conflict("Podrás marcarla como completada cuando empiece la experiencia.");
        s.completar();
        eventos.publishEvent(new SolicitudCompletada(datos(s, oferta)));
        return vista(s, oferta);
    }

    /** Quiénes van a una salida y cómo va mi pedido (si hice uno). No revela mensajes ni pedidos pendientes de otros. */
    @Transactional(readOnly = true)
    public GrupoSalida grupo(UUID cuentaId, UUID ofertaId) {
        List<Solicitud> dentro = solicitudes.findByOfertaIdAndEstadoInOrderByRespondidaEnAscIdAsc(ofertaId, DENTRO);
        Map<UUID, PersonaResumen> p = identidad.resumenes(dentro.stream().map(Solicitud::getViajeroId).toList());
        List<IntegranteSalida> van = dentro.stream()
                .map(s -> new IntegranteSalida(p.getOrDefault(s.getViajeroId(), PersonaResumen.desconocida(s.getViajeroId())), s.getPersonas()))
                .toList();
        MiSolicitudEnSalida mia = solicitudes.findFirstByOfertaIdAndViajeroIdOrderByCreatedAtDesc(ofertaId, cuentaId)
                .map(s -> new MiSolicitudEnSalida(s.getId(), s.getEstado(), s.getPersonas()))
                .orElse(null);
        return new GrupoSalida(van, van.stream().mapToInt(IntegranteSalida::personas).sum(), mia);
    }

    /** Si la oferta se cancela, todas sus solicitudes vivas se cancelan (y se avisa a cada viajero). */
    @ApplicationModuleListener
    void alCancelarOferta(OfertaCancelada evento) {
        for (Solicitud s : solicitudes.findByOfertaIdAndEstadoIn(evento.ofertaId(), VIVAS)) {
            s.cancelar(evento.motivo());
            eventos.publishEvent(new SolicitudCancelada(
                    new DatosSolicitud(s.getId(), s.getOfertaId(), evento.titulo(), s.getViajeroId(), s.getAnfitrionId()),
                    true, evento.motivo()));
        }
    }

    private Solicitud delAnfitrion(UUID anfitrionId, UUID id) {
        Solicitud s = solicitud(id);
        if (!s.esDelAnfitrion(anfitrionId)) throw AppException.notFound("Solicitud no encontrada.");
        return s;
    }

    private Solicitud solicitud(UUID id) {
        return solicitudes.findById(id).orElseThrow(() -> AppException.notFound("Solicitud no encontrada."));
    }

    private OfertaResumen oferta(Solicitud s) {
        return ofertas.resumen(s.getOfertaId()).orElseThrow();
    }

    private static Pageable pagina(int pagina, int tamano) {
        return PageRequest.of(Math.max(pagina, 0), Math.clamp(tamano, 1, 50), Sort.by("createdAt").descending());
    }

    private static DatosSolicitud datos(Solicitud s, OfertaResumen o) {
        return new DatosSolicitud(s.getId(), s.getOfertaId(), o.titulo(), s.getViajeroId(), s.getAnfitrionId());
    }

    private SolicitudVista vista(Solicitud s, OfertaResumen oferta) {
        Map<UUID, PersonaResumen> p = identidad.resumenes(List.of(s.getViajeroId(), s.getAnfitrionId()));
        return armar(s, oferta, p);
    }

    private PageResponse<SolicitudVista> vistas(Page<Solicitud> page) {
        List<UUID> personas = new ArrayList<>();
        page.forEach(s -> { personas.add(s.getViajeroId()); personas.add(s.getAnfitrionId()); });
        Map<UUID, PersonaResumen> p = identidad.resumenes(personas);
        Map<UUID, OfertaResumen> o = ofertas.resumenes(page.map(Solicitud::getOfertaId).toList());
        return PageResponse.of(page.map(s -> armar(s, o.get(s.getOfertaId()), p)));
    }

    private static SolicitudVista armar(Solicitud s, OfertaResumen oferta, Map<UUID, PersonaResumen> p) {
        return new SolicitudVista(s.getId(), s.getEstado(), s.getPersonas(), s.getMensaje(), s.getMotivo(), s.getCreatedAt(),
                s.getRespondidaEn(), oferta,
                p.getOrDefault(s.getViajeroId(), PersonaResumen.desconocida(s.getViajeroId())),
                p.getOrDefault(s.getAnfitrionId(), PersonaResumen.desconocida(s.getAnfitrionId())));
    }
}
