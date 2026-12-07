package pe.turismomach.chat.application;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.modulith.events.ApplicationModuleListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.chat.MensajeEnviado;
import pe.turismomach.chat.domain.Conversacion;
import pe.turismomach.chat.domain.Mensaje;
import pe.turismomach.chat.dto.ConversacionResumen;
import pe.turismomach.chat.dto.MensajeDto;
import pe.turismomach.chat.infrastructure.ConversacionRepository;
import pe.turismomach.chat.infrastructure.MensajeRepository;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.transaccion.DespuesDelCommit;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.identidad.PersonaResumen;
import pe.turismomach.solicitudes.DatosSolicitud;
import pe.turismomach.solicitudes.SolicitudAceptada;

import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatService {

    static final String DESTINO = "/queue/mensajes";
    /** Contra el spam: como máximo 30 mensajes por minuto por persona. */
    private static final int MAXIMO_POR_MINUTO = 30;

    private final ConversacionRepository conversaciones;
    private final MensajeRepository mensajes;
    private final IdentidadApi identidad;
    private final ObjectProvider<SimpMessagingTemplate> mensajeria;
    private final ApplicationEventPublisher eventos;
    private final Cache<String, AtomicInteger> envios = Caffeine.newBuilder()
            .expireAfterWrite(Duration.ofMinutes(2)).maximumSize(100_000).build();

    /** Al aceptar una solicitud se abre la conversación (una sola por solicitud). */
    @ApplicationModuleListener
    void alAceptar(SolicitudAceptada evento) {
        DatosSolicitud d = evento.datos();
        if (conversaciones.existsBySolicitudId(d.solicitudId())) return;
        conversaciones.save(new Conversacion(d.solicitudId(), d.ofertaTitulo(), d.viajeroId(), d.anfitrionId()));
    }

    @Transactional(readOnly = true)
    public PageResponse<ConversacionResumen> bandeja(UUID cuentaId, int pagina, int tamano) {
        Page<Conversacion> page = conversaciones.deParticipante(cuentaId, PageRequest.of(Math.max(pagina, 0), Math.clamp(tamano, 1, 50)));
        List<UUID> ids = page.map(Conversacion::getId).toList();
        Map<UUID, PersonaResumen> personas = identidad.resumenes(page.map(c -> c.otroParticipante(cuentaId)).toList());
        Map<UUID, Mensaje> ultimos = ids.isEmpty() ? Map.of()
                : mensajes.ultimos(ids).stream().collect(Collectors.toMap(Mensaje::getConversacionId, Function.identity()));
        Map<UUID, Long> noLeidos = new HashMap<>();
        if (!ids.isEmpty()) {
            for (Object[] fila : mensajes.noLeidosPorConversacion(cuentaId, ids)) {
                noLeidos.put((UUID) fila[0], ((Number) fila[1]).longValue());
            }
        }
        return PageResponse.of(page.map(c -> {
            UUID otro = c.otroParticipante(cuentaId);
            Mensaje ultimo = ultimos.get(c.getId());
            return new ConversacionResumen(c.getId(), c.getSolicitudId(), c.getOfertaTitulo(),
                    personas.getOrDefault(otro, PersonaResumen.desconocida(otro)), c.getAnfitrionId().equals(cuentaId),
                    ultimo == null ? null : dto(ultimo), noLeidos.getOrDefault(c.getId(), 0L), c.getCreatedAt());
        }));
    }

    /** Mensajes del más nuevo al más antiguo, por cursor ({@code antesDe}) para el scroll infinito. */
    @Transactional(readOnly = true)
    public List<MensajeDto> mensajes(UUID cuentaId, UUID conversacionId, Instant antesDe, int tamano) {
        Conversacion c = propia(cuentaId, conversacionId);
        return mensajes.findByConversacionIdAndCreatedAtBeforeOrderByCreatedAtDesc(c.getId(),
                        antesDe == null ? Instant.now().plusSeconds(1) : antesDe, PageRequest.of(0, Math.clamp(tamano, 1, 100)))
                .stream().filter(m -> !m.isOculto()).map(ChatService::dto).toList();
    }

    @Transactional
    public MensajeDto enviar(UUID autorId, UUID conversacionId, String texto) {
        Conversacion c = propia(autorId, conversacionId);
        limitar(autorId);
        Instant ahora = Instant.now();
        Mensaje m = mensajes.save(new Mensaje(c.getId(), autorId, texto, ahora));
        c.registrarMensaje(autorId, ahora);
        MensajeDto dto = dto(m);
        UUID destinatario = c.otroParticipante(autorId);
        // Se empuja solo si la transacción se confirma: nadie ve un mensaje que no quedó guardado.
        DespuesDelCommit.ejecutar(() -> mensajeria.ifAvailable(t -> {
            t.convertAndSendToUser(destinatario.toString(), DESTINO, dto);
            t.convertAndSendToUser(autorId.toString(), DESTINO, dto); // otras pestañas del autor
        }));
        eventos.publishEvent(new MensajeEnviado(c.getId(), m.getId(), autorId, destinatario, c.getOfertaTitulo()));
        return dto;
    }

    @Transactional
    public void marcarLeida(UUID cuentaId, UUID conversacionId) {
        propia(cuentaId, conversacionId).marcarLeido(cuentaId, Instant.now());
    }

    @Transactional(readOnly = true)
    public long noLeidos(UUID cuentaId) {
        return mensajes.noLeidos(cuentaId);
    }

    private void limitar(UUID autorId) {
        String clave = autorId + "|" + (System.currentTimeMillis() / 60_000);
        if (envios.get(clave, k -> new AtomicInteger()).incrementAndGet() > MAXIMO_POR_MINUTO) {
            throw new AppException("Estás enviando mensajes muy rápido. Espera un momento.", org.springframework.http.HttpStatus.TOO_MANY_REQUESTS);
        }
    }

    private Conversacion propia(UUID cuentaId, UUID conversacionId) {
        return conversaciones.findById(conversacionId).filter(c -> c.participa(cuentaId))
                .orElseThrow(() -> AppException.notFound("Conversación no encontrada."));
    }

    static MensajeDto dto(Mensaje m) {
        return new MensajeDto(m.getId(), m.getConversacionId(), m.getAutorId(), m.getTexto(), m.getCreatedAt());
    }
}
