package pe.turismomach.config.websocket;

import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import pe.turismomach.identidad.IdentidadApi;

/**
 * Seguridad del WebSocket:
 * <ul>
 *   <li>CONNECT exige {@code Authorization: Bearer <access token>} (cabecera STOMP, no HTTP: el
 *       navegador no puede poner cabeceras en el handshake). El principal es el id de la cuenta.</li>
 *   <li>SUBSCRIBE solo a {@code /user/...}: cada quien recibe lo suyo y nada más.</li>
 *   <li>SEND no se usa: los mensajes se envían por REST.</li>
 * </ul>
 */
class AutenticacionStomp implements ChannelInterceptor {

    private final IdentidadApi identidad;

    AutenticacionStomp(IdentidadApi identidad) {
        this.identidad = identidad;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor acceso = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (acceso == null || acceso.getCommand() == null) return message;
        StompCommand comando = acceso.getCommand();
        if (comando == StompCommand.CONNECT) {
            String cabecera = acceso.getFirstNativeHeader("Authorization");
            String token = cabecera != null && cabecera.startsWith("Bearer ") ? cabecera.substring(7).trim() : null;
            var usuario = token == null ? null : identidad.autenticarToken(token).orElse(null);
            if (usuario == null) throw new MessageDeliveryException("No autenticado");
            acceso.setUser(usuario);
        } else if (comando == StompCommand.SUBSCRIBE) {
            String destino = acceso.getDestination();
            if (acceso.getUser() == null || destino == null || !destino.startsWith("/user/queue/")) {
                throw new MessageDeliveryException("Suscripción no permitida");
            }
        } else if (comando == StompCommand.SEND) {
            throw new MessageDeliveryException("Envía los mensajes por la API REST");
        }
        return message;
    }
}
