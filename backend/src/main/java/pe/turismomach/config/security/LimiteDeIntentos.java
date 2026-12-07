package pe.turismomach.config.security;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Límite de peticiones por IP en las rutas de autenticación (ventana fija, en memoria). Frena
 * el probar contraseñas a ciegas y el envío masivo de correos de recuperación. El bloqueo por
 * cuenta (5 fallos → 15 min) lo hace identidad; esto protege incluso con correos que no existen.
 *
 * <p>En memoria basta para una sola instancia. Con varias réplicas, pasar a Redis/Bucket4j.
 */
class LimiteDeIntentos extends OncePerRequestFilter {

    private record Regla(int maximo, Duration ventana) {}

    private static final Map<String, Regla> REGLAS = Map.of(
            "/api/auth/login", new Regla(30, Duration.ofMinutes(5)),
            "/api/auth/registro", new Regla(30, Duration.ofMinutes(5)),
            "/api/auth/password/restablecer", new Regla(30, Duration.ofMinutes(5)),
            "/api/auth/password/olvido", new Regla(5, Duration.ofMinutes(15)),
            "/api/auth/refresh", new Regla(120, Duration.ofMinutes(5)));

    private static final Duration VENTANA_MAXIMA = Duration.ofMinutes(15);

    private final Cache<String, AtomicInteger> contadores = Caffeine.newBuilder()
            .maximumSize(100_000)
            .expireAfterWrite(VENTANA_MAXIMA)
            .build();

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !"POST".equals(request.getMethod()) || !REGLAS.containsKey(request.getRequestURI());
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String ruta = request.getRequestURI();
        Regla regla = REGLAS.get(ruta);
        long ventana = System.currentTimeMillis() / regla.ventana().toMillis();
        String clave = ruta + '|' + request.getRemoteAddr() + '|' + ventana;
        int usados = contadores.get(clave, k -> new AtomicInteger()).incrementAndGet();
        if (usados > regla.maximo()) {
            response.setStatus(429);
            response.setHeader("Retry-After", String.valueOf(regla.ventana().toSeconds()));
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setCharacterEncoding(StandardCharsets.UTF_8.name());
            response.getWriter().write("{\"success\":false,\"message\":\"Demasiados intentos. Espera unos minutos e inténtalo de nuevo.\"}");
            return;
        }
        chain.doFilter(request, response);
    }
}
