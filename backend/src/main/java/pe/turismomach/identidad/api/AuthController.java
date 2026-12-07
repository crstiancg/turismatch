package pe.turismomach.identidad.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.response.ApiResponse;
import pe.turismomach.compartido.seguridad.UsuarioAutenticado;
import pe.turismomach.identidad.application.AuthService;
import pe.turismomach.identidad.application.SesionService;
import pe.turismomach.identidad.dto.CambiarPasswordRequest;
import pe.turismomach.identidad.dto.LoginRequest;
import pe.turismomach.identidad.dto.OlvidoPasswordRequest;
import pe.turismomach.identidad.dto.RegistroRequest;
import pe.turismomach.identidad.dto.RestablecerPasswordRequest;
import pe.turismomach.identidad.dto.SesionResponse;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Autenticación")
public class AuthController {

    private final AuthService auth;
    private final SesionService sesiones;
    private final CookieRefresco cookie;

    @PostMapping("/registro")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Crear una cuenta de viajero y entrar")
    public ApiResponse<SesionResponse> registro(@Valid @RequestBody RegistroRequest req, HttpServletResponse response) {
        return responder(auth.registrar(req), response);
    }

    @PostMapping("/login")
    @Operation(summary = "Iniciar sesión con correo y contraseña")
    public ApiResponse<SesionResponse> login(@Valid @RequestBody LoginRequest req, HttpServletResponse response) {
        return responder(auth.iniciarSesion(req), response);
    }

    @PostMapping("/refresh")
    @Operation(summary = "Renovar el access token con la cookie de sesión")
    public ApiResponse<SesionResponse> refresh(@CookieValue(name = CookieRefresco.NOMBRE, required = false) @Nullable String refresh,
                                               HttpServletResponse response) {
        if (refresh == null || refresh.isBlank()) throw AppException.unauthorized("No hay una sesión abierta.");
        try {
            return responder(sesiones.renovar(refresh), response);
        } catch (AppException e) {
            cookie.borrar(response);
            throw e;
        }
    }

    @PostMapping("/logout")
    @Operation(summary = "Cerrar la sesión de este dispositivo")
    public ApiResponse<Void> logout(@CookieValue(name = CookieRefresco.NOMBRE, required = false) @Nullable String refresh,
                                    HttpServletResponse response) {
        if (refresh != null && !refresh.isBlank()) sesiones.cerrar(refresh);
        cookie.borrar(response);
        return ApiResponse.ok("Sesión cerrada.");
    }

    @PostMapping("/password/olvido")
    @Operation(summary = "Pedir un enlace para restablecer la contraseña")
    public ApiResponse<Void> olvido(@Valid @RequestBody OlvidoPasswordRequest req) {
        auth.solicitarRestablecimiento(req.email());
        return ApiResponse.ok("Si el correo tiene una cuenta, te enviamos un enlace para restablecer tu contraseña.");
    }

    @PostMapping("/password/restablecer")
    @Operation(summary = "Elegir una contraseña nueva con el enlace del correo")
    public ApiResponse<Void> restablecer(@Valid @RequestBody RestablecerPasswordRequest req) {
        auth.restablecer(req);
        return ApiResponse.ok("Listo. Ya puedes entrar con tu nueva contraseña.");
    }

    @PostMapping("/password/cambiar")
    @Operation(summary = "Cambiar la contraseña (cierra las otras sesiones)")
    public ApiResponse<SesionResponse> cambiar(@AuthenticationPrincipal UsuarioAutenticado yo,
                                               @Valid @RequestBody CambiarPasswordRequest req,
                                               HttpServletResponse response) {
        return responder(auth.cambiarPassword(yo.id(), req), response);
    }

    private ApiResponse<SesionResponse> responder(SesionService.Emitida sesion, HttpServletResponse response) {
        sesion.refresh().ifPresent(r -> cookie.poner(response, r));
        return ApiResponse.ok(sesion.respuesta());
    }
}
