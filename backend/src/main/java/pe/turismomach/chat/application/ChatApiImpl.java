package pe.turismomach.chat.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.chat.ChatApi;
import pe.turismomach.chat.MensajeInfo;
import pe.turismomach.chat.infrastructure.ConversacionRepository;
import pe.turismomach.chat.infrastructure.MensajeRepository;
import pe.turismomach.compartido.exception.AppException;

import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
class ChatApiImpl implements ChatApi {

    private final MensajeRepository mensajes;
    private final ConversacionRepository conversaciones;

    @Override
    @Transactional(readOnly = true)
    public Optional<MensajeInfo> mensaje(UUID mensajeId) {
        return mensajes.findById(mensajeId).map(m -> new MensajeInfo(m.getId(), m.getConversacionId(), m.getAutorId(),
                m.getTexto(), m.isOculto(), m.getCreatedAt()));
    }

    @Override
    @Transactional
    public void ocultarMensaje(UUID mensajeId) {
        mensajes.findById(mensajeId).orElseThrow(() -> AppException.notFound("Mensaje no encontrado.")).ocultar();
    }

    @Override
    @Transactional(readOnly = true)
    public long contarConversaciones() {
        return conversaciones.count();
    }
}
