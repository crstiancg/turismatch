package pe.turismomach.soporte;

import com.jayway.jsonpath.JsonPath;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Ayudas para los tests de integración: crea cuentas por la API real y arma peticiones con
 * sesión. Cada petición sale de una IP distinta para no chocar con el límite de intentos.
 */
public final class ClienteDePrueba {

    public static final String PASSWORD = "lagoTiticaca2026";

    private ClienteDePrueba() {}

    public record Sesion(UUID id, String email, String token) {
        public RequestPostProcessor auth() {
            return req -> {
                req.addHeader("Authorization", "Bearer " + token);
                return req;
            };
        }
    }

    public static String emailUnico(String prefijo) {
        return prefijo + "-" + UUID.randomUUID().toString().substring(0, 8) + "@example.com";
    }

    public static RequestPostProcessor ipAleatoria() {
        return req -> {
            ThreadLocalRandom r = ThreadLocalRandom.current();
            req.setRemoteAddr("10." + r.nextInt(256) + "." + r.nextInt(256) + "." + r.nextInt(1, 255));
            return req;
        };
    }

    public static MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder req, String cuerpo) {
        return req.contentType(MediaType.APPLICATION_JSON).content(cuerpo).with(ipAleatoria());
    }

    /** Registra un viajero nuevo y devuelve su sesión. */
    public static Sesion registrar(MockMvc mvc, String nombre) throws Exception {
        String email = emailUnico(nombre.toLowerCase().replace(' ', '.'));
        String cuerpo = mvc.perform(json(post("/api/auth/registro"),
                        "{\"nombre\":\"%s\",\"email\":\"%s\",\"password\":\"%s\"}".formatted(nombre, email, PASSWORD)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return new Sesion(UUID.fromString(JsonPath.read(cuerpo, "$.data.cuenta.id")), email,
                JsonPath.read(cuerpo, "$.data.accessToken"));
    }

    /** Inicia sesión de nuevo (p. ej. después de que cambiaron sus roles). */
    public static Sesion entrar(MockMvc mvc, String email, String password) throws Exception {
        String cuerpo = mvc.perform(json(post("/api/auth/login"),
                        "{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return new Sesion(UUID.fromString(JsonPath.read(cuerpo, "$.data.cuenta.id")), email,
                JsonPath.read(cuerpo, "$.data.accessToken"));
    }
}
