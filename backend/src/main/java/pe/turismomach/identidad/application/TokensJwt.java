package pe.turismomach.identidad.application;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;
import java.util.UUID;

/**
 * Access tokens JWT (HS256). Llevan solo el id de la cuenta: roles, permisos y estado se leen en
 * cada petición (con caché corta), así suspender o cambiar roles tiene efecto casi inmediato.
 */
@Component
class TokensJwt {

    private final SecretKey clave;
    private final IdentidadProperties props;

    TokensJwt(IdentidadProperties props) {
        this.props = props;
        if (props.jwtSecret() == null || props.jwtSecret().isBlank()) {
            throw new IllegalStateException("Falta app.identidad.jwt-secret (en desarrollo va en backend/config/application-dev.yml)");
        }
        this.clave = Keys.hmacShaKeyFor(Decoders.BASE64.decode(props.jwtSecret()));
    }

    record Emitido(String token, Instant expiraEn) {}

    record Datos(UUID cuentaId, Instant emitidoEn) {}

    Emitido emitir(UUID cuentaId) {
        Instant ahora = Instant.now();
        Instant expira = ahora.plus(props.accessTtl());
        String token = Jwts.builder()
                .subject(cuentaId.toString())
                .issuedAt(Date.from(ahora))
                .expiration(Date.from(expira))
                .signWith(clave)
                .compact();
        return new Emitido(token, expira);
    }

    Optional<Datos> leer(String token) {
        try {
            Claims claims = Jwts.parser().verifyWith(clave).build().parseSignedClaims(token).getPayload();
            return Optional.of(new Datos(UUID.fromString(claims.getSubject()), claims.getIssuedAt().toInstant()));
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }
}
