package pe.turismomach.anfitriones.application;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import pe.turismomach.anfitriones.AnfitrionVerificado;
import pe.turismomach.anfitriones.VerificacionRechazada;
import pe.turismomach.anfitriones.domain.Anfitrion;
import pe.turismomach.anfitriones.domain.EstadoVerificacion;
import pe.turismomach.anfitriones.domain.SolicitudVerificacion;
import pe.turismomach.anfitriones.dto.EnviarSolicitudRequest;
import pe.turismomach.anfitriones.dto.MiSolicitud;
import pe.turismomach.anfitriones.dto.VerificacionAdmin;
import pe.turismomach.anfitriones.infrastructure.AnfitrionRepository;
import pe.turismomach.anfitriones.infrastructure.SolicitudVerificacionRepository;
import pe.turismomach.compartido.almacenamiento.AlmacenamientoArchivos;
import pe.turismomach.compartido.almacenamiento.ImagenSubida;
import pe.turismomach.compartido.auditoria.Auditoria;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.seguridad.Roles;
import pe.turismomach.compartido.texto.Idiomas;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.identidad.PersonaResumen;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/** "Quiero ser anfitrión" y la cola de verificación del admin. */
@Service
@RequiredArgsConstructor
@Slf4j
public class VerificacionService {

    /** Tiempo que se guardan el DNI y la selfie después de la decisión (por si hay un reclamo). */
    static final Duration RETENCION_DOCUMENTOS = Duration.ofDays(30);

    private final SolicitudVerificacionRepository solicitudes;
    private final AnfitrionRepository anfitriones;
    private final AlmacenamientoArchivos archivos;
    private final IdentidadApi identidad;
    private final Auditoria auditoria;
    private final ApplicationEventPublisher eventos;

    @Transactional
    public MiSolicitud enviar(UUID cuentaId, EnviarSolicitudRequest req) {
        if (identidad.tieneRol(cuentaId, Roles.ANFITRION)) throw AppException.conflict("Ya eres anfitrión verificado.");
        if (solicitudes.existsByCuentaIdAndEstado(cuentaId, EstadoVerificacion.PENDIENTE)) {
            throw AppException.conflict("Ya tienes una solicitud en revisión. Te avisaremos cuando tengamos respuesta.");
        }
        List<String> idiomas = Idiomas.normalizar(req.idiomas());
        if (idiomas.isEmpty()) throw AppException.badRequest("Elige al menos un idioma válido.");
        String dni = guardarPrivado(req.dni());
        String selfie = guardarPrivado(req.selfie());
        SolicitudVerificacion s = solicitudes.save(
                new SolicitudVerificacion(cuentaId, dni, selfie, req.motivo(), req.presentacion(), idiomas));
        return mia(s);
    }

    @Transactional(readOnly = true)
    public Optional<MiSolicitud> ultimaDe(UUID cuentaId) {
        return solicitudes.findFirstByCuentaIdOrderByCreatedAtDesc(cuentaId).map(this::mia);
    }

    @Transactional(readOnly = true)
    public PageResponse<VerificacionAdmin> cola(EstadoVerificacion estado, int pagina, int tamano) {
        Sort orden = estado == EstadoVerificacion.PENDIENTE ? Sort.by("createdAt") : Sort.by("revisadoEn").descending();
        Page<SolicitudVerificacion> page = solicitudes.findByEstado(estado,
                PageRequest.of(Math.max(pagina, 0), Math.clamp(tamano, 1, 50), orden));
        Map<UUID, PersonaResumen> personas = identidad.resumenes(page.map(SolicitudVerificacion::getCuentaId).toList());
        return PageResponse.of(page.map(s -> new VerificacionAdmin(s.getId(),
                personas.getOrDefault(s.getCuentaId(), PersonaResumen.desconocida(s.getCuentaId())),
                identidad.email(s.getCuentaId()).orElse(null), s.getMotivo(), s.getPresentacion(), s.getIdiomas(),
                s.getEstado(), s.getObservacion(), s.getCreatedAt(), s.getRevisadoEn(), s.tieneDocumentos())));
    }

    /** Solo para el admin: el controller lo entrega sin caché y nunca como URL pública. */
    @Transactional // escribe en la auditoría
    public AlmacenamientoArchivos.ArchivoPrivado documento(UUID solicitudId, boolean selfie, UUID adminId) {
        SolicitudVerificacion s = solicitud(solicitudId);
        String clave = selfie ? s.getSelfieClave() : s.getDniClave();
        if (clave == null) throw AppException.notFound("El documento ya fue eliminado por la política de retención.");
        auditoria.registrar(adminId, "DOCUMENTO_VISTO", "VERIFICACION", solicitudId, selfie ? "selfie" : "dni");
        return archivos.leerPrivado(clave);
    }

    @Transactional
    public void aprobar(UUID solicitudId, UUID adminId) {
        SolicitudVerificacion s = solicitud(solicitudId);
        s.aprobar(adminId);
        identidad.asignarRol(s.getCuentaId(), Roles.ANFITRION, adminId);
        Anfitrion perfil = anfitriones.findById(s.getCuentaId())
                .orElseGet(() -> new Anfitrion(s.getCuentaId(), s.getPresentacion(), s.getIdiomas()));
        perfil.activar(true);
        anfitriones.save(perfil);
        auditoria.registrar(adminId, "VERIFICACION_APROBADA", "VERIFICACION", solicitudId, null);
        eventos.publishEvent(new AnfitrionVerificado(s.getCuentaId()));
    }

    @Transactional
    public void rechazar(UUID solicitudId, String observacion, UUID adminId) {
        SolicitudVerificacion s = solicitud(solicitudId);
        s.rechazar(adminId, observacion);
        auditoria.registrar(adminId, "VERIFICACION_RECHAZADA", "VERIFICACION", solicitudId, observacion);
        eventos.publishEvent(new VerificacionRechazada(s.getCuentaId(), s.getObservacion()));
    }

    /** Cada noche borra los documentos de solicitudes decididas hace más de 30 días. */
    @Scheduled(cron = "0 15 3 * * *")
    @Transactional
    public void aplicarRetencion() {
        List<SolicitudVerificacion> vencidas = solicitudes.conDocumentosVencidos(Instant.now().minus(RETENCION_DOCUMENTOS));
        for (SolicitudVerificacion s : vencidas) {
            if (s.getDniClave() != null) archivos.eliminarPrivado(s.getDniClave());
            if (s.getSelfieClave() != null) archivos.eliminarPrivado(s.getSelfieClave());
            s.olvidarDocumentos();
        }
        if (!vencidas.isEmpty()) log.info("Documentos de verificación eliminados por retención: {}", vencidas.size());
    }

    private String guardarPrivado(MultipartFile archivo) {
        String extension = ImagenSubida.validar(archivo);
        try {
            return archivos.guardarPrivado("verificaciones", extension, ImagenSubida.contentType(extension),
                    archivo.getInputStream(), archivo.getSize());
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private SolicitudVerificacion solicitud(UUID id) {
        return solicitudes.findById(id).orElseThrow(() -> AppException.notFound("Solicitud no encontrada."));
    }

    private MiSolicitud mia(SolicitudVerificacion s) {
        return new MiSolicitud(s.getId(), s.getEstado(), s.getObservacion(), s.getCreatedAt(), s.getRevisadoEn());
    }
}
