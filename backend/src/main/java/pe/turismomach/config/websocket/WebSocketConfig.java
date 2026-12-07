package pe.turismomach.config.websocket;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;
import pe.turismomach.config.security.CorsProperties;
import pe.turismomach.identidad.IdentidadApi;

/**
 * STOMP sobre WebSocket en {@code /ws}. El servidor solo EMPUJA (mensajes de chat y avisos) a
 * destinos de usuario {@code /user/queue/...}; los clientes escriben por REST, que valida y guarda.
 *
 * <p>Broker simple en memoria: suficiente para una instancia. Con varias réplicas, pasar a un
 * broker externo (RabbitMQ con STOMP relay) para que el mensaje llegue a la réplica del destinatario.
 */
@Configuration
@EnableWebSocketMessageBroker
@RequiredArgsConstructor
class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final IdentidadApi identidad;
    private final CorsProperties cors;

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws").setAllowedOrigins(cors.origenes().toArray(String[]::new));
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // Latidos cada 20 s: detectan conexiones caídas (celulares que pierden señal en el lago).
        registry.enableSimpleBroker("/queue").setHeartbeatValue(new long[]{20_000, 20_000}).setTaskScheduler(latidos());
        registry.setUserDestinationPrefix("/user");
        registry.setApplicationDestinationPrefixes("/app");
    }

    @Bean
    ThreadPoolTaskScheduler latidos() {
        ThreadPoolTaskScheduler scheduler = new ThreadPoolTaskScheduler();
        scheduler.setPoolSize(1);
        scheduler.setThreadNamePrefix("ws-latido-");
        return scheduler;
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new AutenticacionStomp(identidad));
    }
}
