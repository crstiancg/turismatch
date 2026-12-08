package pe.turismomach.moderacion.application;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.compartido.auditoria.Auditoria;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.identidad.PersonaResumen;
import pe.turismomach.moderacion.application.objetivos.ObjetivoReportable;
import pe.turismomach.moderacion.domain.AccionModeracion;
import pe.turismomach.moderacion.domain.EstadoReporte;
import pe.turismomach.moderacion.domain.Reporte;
import pe.turismomach.moderacion.domain.TipoReporte;
import pe.turismomach.moderacion.dto.CrearReporteRequest;
import pe.turismomach.moderacion.dto.ReporteAdmin;
import pe.turismomach.moderacion.infrastructure.ReporteRepository;

import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class ModeracionService {

    private final ReporteRepository reportes;
    private final IdentidadApi identidad;
    private final Auditoria auditoria;
    private final Map<TipoReporte, ObjetivoReportable> objetivos = new EnumMap<>(TipoReporte.class);

    public ModeracionService(ReporteRepository reportes, IdentidadApi identidad, Auditoria auditoria,
                             List<ObjetivoReportable> disponibles) {
        this.reportes = reportes;
        this.identidad = identidad;
        this.auditoria = auditoria;
        disponibles.forEach(o -> objetivos.put(o.tipo(), o));
        for (TipoReporte tipo : TipoReporte.values()) {
            if (!objetivos.containsKey(tipo)) throw new IllegalStateException("Falta un ObjetivoReportable para " + tipo);
        }
    }

    @Transactional
    public void reportar(UUID reportanteId, CrearReporteRequest req) {
        ObjetivoReportable objetivo = objetivo(req.tipo());
        UUID responsable = objetivo.responsable(req.objetivoId())
                .orElseThrow(() -> AppException.notFound("No encontramos lo que quieres reportar."));
        if (responsable.equals(reportanteId)) throw AppException.badRequest("No puedes reportar tu propio contenido.");
        if (reportes.existsByReportanteIdAndTipoAndObjetivoIdAndEstado(reportanteId, req.tipo(), req.objetivoId(), EstadoReporte.PENDIENTE)) {
            return; // ya lo reportó y está en revisión: no se duplica
        }
        reportes.save(new Reporte(reportanteId, req.tipo(), req.objetivoId(), req.motivo(), req.detalle()));
    }

    @Transactional(readOnly = true)
    public PageResponse<ReporteAdmin> cola(EstadoReporte estado, int pagina, int tamano) {
        Sort orden = estado == EstadoReporte.PENDIENTE ? Sort.by("createdAt") : Sort.by("resueltoEn").descending();
        Page<Reporte> page = reportes.findByEstado(estado, PageRequest.of(Math.max(pagina, 0), Math.clamp(tamano, 1, 50), orden));
        List<UUID> personas = new ArrayList<>(page.map(Reporte::getReportanteId).toList());
        Map<UUID, UUID> responsables = new HashMap<>();
        page.forEach(r -> objetivo(r.getTipo()).responsable(r.getObjetivoId()).ifPresent(id -> {
            responsables.put(r.getId(), id);
            personas.add(id);
        }));
        Map<UUID, PersonaResumen> resumenes = identidad.resumenes(personas);
        return PageResponse.of(page.map(r -> {
            ObjetivoReportable o = objetivo(r.getTipo());
            UUID responsable = responsables.get(r.getId());
            return new ReporteAdmin(r.getId(), r.getTipo(), r.getObjetivoId(), r.getMotivo(), r.getDetalle(), r.getEstado(),
                    resumenes.getOrDefault(r.getReportanteId(), PersonaResumen.desconocida(r.getReportanteId())),
                    o.contenido(r.getObjetivoId()).orElse(null),
                    o.foto(r.getObjetivoId()).orElse(null),
                    responsable == null ? null : resumenes.getOrDefault(responsable, PersonaResumen.desconocida(responsable)),
                    o.accionesPosibles(),
                    reportes.countByTipoAndObjetivoIdAndEstado(r.getTipo(), r.getObjetivoId(), EstadoReporte.PENDIENTE),
                    r.getCreatedAt(), r.getAccion(), r.getNotaAdmin(), r.getResueltoEn());
        }));
    }

    @Transactional
    public void resolver(UUID reporteId, AccionModeracion accion, String nota, UUID adminId) {
        Reporte r = reportes.findById(reporteId).orElseThrow(() -> AppException.notFound("Reporte no encontrado."));
        ObjetivoReportable objetivo = objetivo(r.getTipo());
        if (!objetivo.accionesPosibles().contains(accion)) {
            throw AppException.badRequest("Esa acción no aplica a un reporte de tipo " + r.getTipo() + ".");
        }
        String motivo = nota == null || nota.isBlank() ? "Incumple las normas de la comunidad." : nota.trim();
        r.resolver(accion, nota, adminId);
        if (accion == AccionModeracion.SUSPENDER_CUENTA) {
            UUID responsable = objetivo.responsable(r.getObjetivoId())
                    .orElseThrow(() -> AppException.notFound("El contenido ya no existe."));
            if (responsable.equals(adminId)) throw AppException.badRequest("No puedes suspender tu propia cuenta.");
            identidad.suspender(responsable, motivo, adminId);
        } else if (accion != AccionModeracion.NINGUNA) {
            objetivo.aplicar(accion, r.getObjetivoId(), motivo, adminId);
        }
        auditoria.registrar(adminId, "REPORTE_" + r.getEstado(), "REPORTE", reporteId, accion + (nota == null ? "" : ": " + nota));
    }

    @Transactional(readOnly = true)
    public long pendientes() {
        return reportes.countByEstado(EstadoReporte.PENDIENTE);
    }

    private ObjetivoReportable objetivo(TipoReporte tipo) {
        return objetivos.get(tipo);
    }
}
