package pe.turismomach.compartido.correo;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/** Desarrollo: el correo no sale; se escribe en el log para poder leer enlaces y códigos. */
@Component
@ConditionalOnProperty(name = "app.correo.proveedor", havingValue = "log", matchIfMissing = true)
@Slf4j
class CorreoEnLog implements EnvioCorreo {

    @Override
    public void enviar(String para, String asunto, String texto) {
        log.info("""

                ✉️  CORREO (no enviado, solo desarrollo)
                Para:   {}
                Asunto: {}
                {}
                """, para, asunto, texto);
    }
}
