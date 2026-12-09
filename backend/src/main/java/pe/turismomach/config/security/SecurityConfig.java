package pe.turismomach.config.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import pe.turismomach.identidad.IdentidadApi;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * Cadena de seguridad: API sin estado, todo cerrado salvo la lista explícita de rutas públicas.
 *
 * <p>Paso 0: solo la estructura. En el paso 1 ({@code identidad}) se agregan el filtro JWT,
 * el rate limit por IP y el proveedor de autenticación, igual que en el proyecto de referencia.
 *
 * <p>Las rutas públicas se nombran una por una: abrir un prefijo entero (p. ej. {@code /api/auth/**})
 * deja expuestos endpoints que sí necesitan usuario.
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
class SecurityConfig {

    /** Lecturas públicas (GET) del catálogo: cualquiera puede mirar sin cuenta. */
    private static final String[] LECTURAS_PUBLICAS = {
            "/api/usuarios/*",
            "/api/lugares", "/api/lugares/mapa", "/api/lugares/*", "/api/regiones",
            "/api/anfitriones", "/api/anfitriones/*",
            "/api/ofertas", "/api/ofertas/*",
            "/api/resenas/anfitrion/*", "/api/resenas/anfitrion/*/resumen", "/api/resenas/resumenes",
            "/api/publicaciones", "/api/publicaciones/*",
            "/api/categorias",
    };

    private static final String[] RUTAS_PERSONALES_BAJO_COMODIN = {
            "/api/anfitriones/yo", "/api/ofertas/mias", "/api/ofertas/para-ti", "/api/ofertas/siguiendo",
            "/api/publicaciones/para-ti", "/api/publicaciones/siguiendo",
    };

    private static final String[] RUTAS_PUBLICAS = {
            "/api/sistema/estado",
            "/api/auth/registro", "/api/auth/login", "/api/auth/refresh", "/api/auth/logout",
            "/api/auth/password/olvido", "/api/auth/password/restablecer",
            "/archivos/**",            // archivos públicos en desarrollo (almacenamiento local)
            "/actuator/health",
            "/ws", "/ws/**",           // handshake del WebSocket: la autenticación va en el CONNECT de STOMP
            "/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**",
    };

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, CorsConfigurationSource cors, IdentidadApi identidad) throws Exception {
        return http
                // Sin sesión ni cookies de autenticación en la API: el access token viaja en
                // `Authorization`. El refresh va en una cookie httpOnly limitada a /api/auth.
                .csrf(AbstractHttpConfigurer::disable)
                .cors(c -> c.configurationSource(cors))
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .headers(h -> h
                        .frameOptions(f -> f.deny())
                        .httpStrictTransportSecurity(hsts -> hsts.includeSubDomains(true).maxAgeInSeconds(31_536_000))
                        .referrerPolicy(r -> r.policy(ReferrerPolicyHeaderWriter.ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN)))
                .exceptionHandling(e -> e
                        .authenticationEntryPoint(RespuestaJsonDeSeguridad.noAutenticado())
                        .accessDeniedHandler(RespuestaJsonDeSeguridad.accesoDenegado()))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(RUTAS_PUBLICAS).permitAll()
                        // Rutas "mías" que caen bajo un comodín público: van antes y piden sesión.
                        .requestMatchers(RUTAS_PERSONALES_BAJO_COMODIN).authenticated()
                        .requestMatchers(HttpMethod.GET, LECTURAS_PUBLICAS).permitAll()
                        .anyRequest().authenticated())
                .addFilterBefore(new LimiteDeIntentos(), UsernamePasswordAuthenticationFilter.class)
                .addFilterBefore(new FiltroJwt(identidad), UsernamePasswordAuthenticationFilter.class)
                .build();
    }

    /**
     * En el navegador el frontend llama a la API por su propio dominio (Next reescribe /api al
     * backend), así que CORS solo hace falta si un cliente llama directo al puerto del backend.
     */
    @Bean
    CorsConfigurationSource corsConfigurationSource(CorsProperties props) {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(props.origenes());
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-Requested-With"));
        config.setExposedHeaders(List.of("Content-Disposition"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
