package pe.turismomach.notificaciones.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import pe.turismomach.compartido.correo.EnvioCorreo;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.solicitudes.DatosSolicitud;

import java.util.UUID;

/**
 * Correos de los momentos importantes. Por ahora solo en español y en texto plano.
 * El enlace lleva a la página donde se actúa (bandeja, mis planes…).
 */
@Component
@RequiredArgsConstructor
class Correos {

    private final EnvioCorreo envio;
    private final IdentidadApi identidad;
    private final NotificacionesProperties props;

    void bienvenida(UUID cuentaId, String nombre) {
        enviar(cuentaId, "Te damos la bienvenida a turismomach", """
                Hola, %s:

                Ya tienes tu cuenta. Explora los lugares de Puno y únete a experiencias con anfitriones locales verificados.
                %s
                """.formatted(nombre, enlace("/es/lugares")));
    }

    void verificacionAprobada(UUID cuentaId) {
        enviar(cuentaId, "Ya eres anfitrión verificado", """
                ¡Listo! Revisamos tus datos y ya eres anfitrión verificado.
                Completa tu perfil y publica tu primera oferta:
                %s
                """.formatted(enlace("/es/anfitrion/ofertas")));
    }

    void verificacionRechazada(UUID cuentaId, String observacion) {
        enviar(cuentaId, "Revisamos tu solicitud de anfitrión", """
                No pudimos aprobar tu solicitud por este motivo:
                %s

                Puedes corregirlo y enviarla de nuevo:
                %s
                """.formatted(observacion, enlace("/es/anfitrion/verificacion")));
    }

    void solicitudRecibida(DatosSolicitud d) {
        enviar(d.anfitrionId(), "Nueva solicitud para «" + d.ofertaTitulo() + "»", """
                Alguien quiere unirse a «%s». Respóndele desde tu bandeja:
                %s
                """.formatted(d.ofertaTitulo(), enlace("/es/anfitrion/solicitudes")));
    }

    void solicitudAceptada(DatosSolicitud d) {
        enviar(d.viajeroId(), "Te aceptaron en «" + d.ofertaTitulo() + "»", """
                ¡Buenas noticias! El anfitrión aceptó tu solicitud para «%s».
                Ya pueden conversar para coordinar los detalles:
                %s
                """.formatted(d.ofertaTitulo(), enlace("/es/mensajes")));
    }

    void ofertaCancelada(DatosSolicitud d, String motivo) {
        enviar(d.viajeroId(), "Se canceló «" + d.ofertaTitulo() + "»", """
                El anfitrión canceló «%s». Motivo: %s

                Mira otras experiencias:
                %s
                """.formatted(d.ofertaTitulo(), motivo, enlace("/es/ofertas")));
    }

    private void enviar(UUID cuentaId, String asunto, String texto) {
        identidad.email(cuentaId).ifPresent(email -> envio.enviar(email, asunto, texto));
    }

    private String enlace(String ruta) {
        return props.frontendUrl().replaceAll("/+$", "") + ruta;
    }
}
