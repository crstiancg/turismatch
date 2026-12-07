package pe.turismomach.identidad.api;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;
import pe.turismomach.identidad.application.IdentidadProperties;

import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;

/**
 * Cookie httpOnly del refresh token: el JavaScript del navegador no puede leerla (XSS) y solo
 * viaja a /api/auth (no en cada petición). SameSite=Lax corta el CSRF desde otros sitios.
 */
@Component
@RequiredArgsConstructor
class CookieRefresco {

    static final String NOMBRE = "tm_refresh";
    private static final String RUTA = "/api/auth";

    private final IdentidadProperties props;

    void poner(HttpServletResponse response, String refresh) {
        escribir(response, refresh, props.refreshTtl());
    }

    void borrar(HttpServletResponse response) {
        escribir(response, "", Duration.ZERO);
    }

    private void escribir(HttpServletResponse response, String valor, Duration vida) {
        ResponseCookie cookie = ResponseCookie.from(NOMBRE, valor)
                .httpOnly(true)
                .secure(props.cookieSegura())
                .sameSite("Lax")
                .path(RUTA)
                .maxAge(vida)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}
