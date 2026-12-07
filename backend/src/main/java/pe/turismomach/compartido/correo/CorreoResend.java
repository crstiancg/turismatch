package pe.turismomach.compartido.correo;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

/** Producción: envío por la API HTTP de Resend (https://resend.com). */
@Component
@ConditionalOnProperty(name = "app.correo.proveedor", havingValue = "resend")
@Slf4j
class CorreoResend implements EnvioCorreo {

    private final RestClient http;
    private final CorreoProperties props;

    CorreoResend(CorreoProperties props) {
        this.props = props;
        this.http = RestClient.builder()
                .baseUrl("https://api.resend.com")
                .defaultHeader("Authorization", "Bearer " + props.resendApiKey())
                .build();
    }

    @Override
    public void enviar(String para, String asunto, String texto) {
        try {
            http.post().uri("/emails")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("from", props.remitente(), "to", List.of(para), "subject", asunto, "text", texto))
                    .retrieve()
                    .toBodilessEntity();
        } catch (RuntimeException e) {
            // Un correo que falla no debe tumbar la operación que lo originó.
            log.error("No se pudo enviar el correo '{}' a {}: {}", asunto, para, e.getMessage());
        }
    }
}
