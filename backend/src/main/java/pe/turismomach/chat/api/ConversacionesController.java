package pe.turismomach.chat.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pe.turismomach.chat.application.ChatService;
import pe.turismomach.chat.dto.ContadorMensajes;
import pe.turismomach.chat.dto.ConversacionResumen;
import pe.turismomach.chat.dto.EnviarMensajeRequest;
import pe.turismomach.chat.dto.MensajeDto;
import pe.turismomach.compartido.response.ApiResponse;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.seguridad.UsuarioAutenticado;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/conversaciones")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('chat:usar')")
@Tag(name = "Mensajes")
public class ConversacionesController {

    private final ChatService chat;

    @GetMapping
    @Operation(summary = "Mis conversaciones, la más reciente primero")
    public ApiResponse<PageResponse<ConversacionResumen>> bandeja(@AuthenticationPrincipal UsuarioAutenticado yo,
                                                                 @RequestParam(defaultValue = "0") int pagina,
                                                                 @RequestParam(defaultValue = "20") int tamano) {
        return ApiResponse.ok(chat.bandeja(yo.id(), pagina, tamano));
    }

    @GetMapping("/no-leidos")
    @Operation(summary = "Total de mensajes sin leer")
    public ApiResponse<ContadorMensajes> noLeidos(@AuthenticationPrincipal UsuarioAutenticado yo) {
        return ApiResponse.ok(new ContadorMensajes(chat.noLeidos(yo.id())));
    }

    @GetMapping("/{id}/mensajes")
    @Operation(summary = "Mensajes, del más nuevo al más antiguo (cursor: antesDe)")
    public ApiResponse<List<MensajeDto>> mensajes(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id,
                                                  @RequestParam(required = false) @Nullable Instant antesDe,
                                                  @RequestParam(defaultValue = "30") int tamano) {
        return ApiResponse.ok(chat.mensajes(yo.id(), id, antesDe, tamano));
    }

    @PostMapping("/{id}/mensajes")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Enviar un mensaje (llega en vivo a /user/queue/mensajes)")
    public ApiResponse<MensajeDto> enviar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id,
                                          @Valid @RequestBody EnviarMensajeRequest req) {
        return ApiResponse.ok(chat.enviar(yo.id(), id, req.texto()));
    }

    @PostMapping("/{id}/leer")
    @Operation(summary = "Marcar la conversación como leída")
    public ApiResponse<Void> leer(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id) {
        chat.marcarLeida(yo.id(), id);
        return ApiResponse.ok("Listo.");
    }
}
