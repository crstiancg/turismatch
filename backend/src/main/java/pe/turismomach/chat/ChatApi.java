package pe.turismomach.chat;

import java.util.Optional;
import java.util.UUID;

/** Lo único del módulo chat que pueden usar los demás módulos. */
public interface ChatApi {

    Optional<MensajeInfo> mensaje(UUID mensajeId);

    /** Moderación: el mensaje deja de mostrarse a los participantes. */
    void ocultarMensaje(UUID mensajeId);

    long contarConversaciones();
}
