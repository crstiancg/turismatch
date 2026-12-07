package pe.turismomach.notificaciones.application;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.transaccion.DespuesDelCommit;
import pe.turismomach.notificaciones.domain.Notificacion;
import pe.turismomach.notificaciones.domain.TipoNotificacion;
import pe.turismomach.notificaciones.dto.NotificacionDto;
import pe.turismomach.notificaciones.infrastructure.NotificacionRepository;

import java.time.Instant;
import java.util.UUID;

/** Bandeja de avisos de cada persona, con aviso en vivo por WebSocket si está conectada. */
@Service
@RequiredArgsConstructor
public class NotificacionesService {

    static final String DESTINO = "/queue/notificaciones";

    private final NotificacionRepository notificaciones;
    private final ObjectProvider<SimpMessagingTemplate> mensajeria;

    @Transactional
    public void avisar(UUID cuentaId, TipoNotificacion tipo, UUID referenciaId, String contexto) {
        Notificacion n = notificaciones.save(new Notificacion(cuentaId, tipo, referenciaId, contexto));
        // Se empuja al confirmar: si el cliente recarga la bandeja al recibirlo, el aviso ya está guardado.
        // Si no hay WebSocket (tests sin broker) o la persona no está conectada, el aviso queda en la bandeja.
        NotificacionDto dto = dto(n);
        DespuesDelCommit.ejecutar(() -> mensajeria.ifAvailable(m -> m.convertAndSendToUser(cuentaId.toString(), DESTINO, dto)));
    }

    @Transactional(readOnly = true)
    public PageResponse<NotificacionDto> listar(UUID cuentaId, int pagina, int tamano) {
        var pr = PageRequest.of(Math.max(pagina, 0), Math.clamp(tamano, 1, 50), Sort.by("createdAt").descending());
        return PageResponse.of(notificaciones.findByCuentaId(cuentaId, pr).map(NotificacionesService::dto));
    }

    @Transactional(readOnly = true)
    public long noLeidas(UUID cuentaId) {
        return notificaciones.countByCuentaIdAndLeidaEnIsNull(cuentaId);
    }

    @Transactional
    public void marcarLeida(UUID cuentaId, UUID id) {
        Notificacion n = notificaciones.findById(id).filter(x -> x.getCuentaId().equals(cuentaId))
                .orElseThrow(() -> AppException.notFound("Aviso no encontrado."));
        n.marcarLeida(Instant.now());
    }

    @Transactional
    public void marcarTodasLeidas(UUID cuentaId) {
        notificaciones.marcarTodasLeidas(cuentaId, Instant.now());
    }

    static NotificacionDto dto(Notificacion n) {
        return new NotificacionDto(n.getId(), n.getTipo(), n.getReferenciaId(), n.getContexto(), n.getLeidaEn() != null,
                n.getCreatedAt());
    }
}
