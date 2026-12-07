package pe.turismomach.config.security;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * 401 y 403 con el mismo formato que {@code ApiResponse}. Sin esto, Spring Security responde
 * con cuerpo vacío o HTML y el frontend no puede mostrar el mensaje.
 */
final class RespuestaJsonDeSeguridad {

    private RespuestaJsonDeSeguridad() {}

    static AuthenticationEntryPoint noAutenticado() {
        return (request, response, ex) -> escribir(response, HttpServletResponse.SC_UNAUTHORIZED, "No autenticado");
    }

    static AccessDeniedHandler accesoDenegado() {
        return (request, response, ex) -> escribir(response, HttpServletResponse.SC_FORBIDDEN, "Acceso denegado");
    }

    private static void escribir(HttpServletResponse response, int status, String mensaje) throws IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write("{\"success\":false,\"message\":\"" + mensaje + "\"}");
    }
}
