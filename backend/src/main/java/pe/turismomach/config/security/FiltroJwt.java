package pe.turismomach.config.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;
import pe.turismomach.compartido.seguridad.UsuarioAutenticado;
import pe.turismomach.identidad.IdentidadApi;

import java.io.IOException;
import java.util.List;
import java.util.stream.Stream;

/**
 * Lee {@code Authorization: Bearer <token>} y, si vale, deja al {@link UsuarioAutenticado} como
 * principal. Un token inválido no corta la petición aquí: si la ruta es privada, Spring Security
 * responde 401 más adelante; si es pública, sigue como anónima.
 */
class FiltroJwt extends OncePerRequestFilter {

    private static final String PREFIJO = "Bearer ";

    private final IdentidadApi identidad;

    FiltroJwt(IdentidadApi identidad) {
        this.identidad = identidad;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String cabecera = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (cabecera != null && cabecera.startsWith(PREFIJO)) {
            identidad.autenticarToken(cabecera.substring(PREFIJO.length()).trim()).ifPresent(usuario ->
                    SecurityContextHolder.getContext().setAuthentication(
                            new UsernamePasswordAuthenticationToken(usuario, null, autoridades(usuario))));
        }
        chain.doFilter(request, response);
    }

    /** Permisos tal cual ({@code hasAuthority('oferta:publicar')}) y roles con prefijo ({@code hasRole('ADMIN')}). */
    static List<GrantedAuthority> autoridades(UsuarioAutenticado usuario) {
        return Stream.concat(
                usuario.permisos().stream().map(SimpleGrantedAuthority::new),
                usuario.roles().stream().map(r -> new SimpleGrantedAuthority("ROLE_" + r))
        ).map(GrantedAuthority.class::cast).toList();
    }
}
