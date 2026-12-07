package pe.turismomach.identidad;

import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import pe.turismomach.TestcontainersConfiguration;
import pe.turismomach.compartido.seguridad.Roles;
import pe.turismomach.soporte.ClienteDePrueba;
import pe.turismomach.soporte.ClienteDePrueba.Sesion;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static pe.turismomach.soporte.ClienteDePrueba.PASSWORD;
import static pe.turismomach.soporte.ClienteDePrueba.json;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class IdentidadTest {

    @Autowired
    WebApplicationContext context;

    @Autowired
    IdentidadApi identidad;

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    @Test
    void registrarseCreaUnViajeroYAbreSesion() throws Exception {
        String email = ClienteDePrueba.emailUnico("viajero");
        mvc.perform(json(post("/api/auth/registro"),
                        "{\"nombre\":\"Rosa Mamani\",\"email\":\"%s\",\"password\":\"%s\"}".formatted(email.toUpperCase(), PASSWORD)))
                .andExpect(status().isCreated())
                .andExpect(cookie().httpOnly("tm_refresh", true))
                .andExpect(cookie().path("tm_refresh", "/api/auth"))
                .andExpect(jsonPath("$.data.cuenta.email").value(email))
                .andExpect(jsonPath("$.data.cuenta.roles[0]").value(Roles.VIAJERO))
                .andExpect(jsonPath("$.data.cuenta.permisos", hasItem("solicitud:crear")));
    }

    @Test
    void noSePuedeRegistrarDosVecesElMismoCorreo() throws Exception {
        Sesion ana = ClienteDePrueba.registrar(mvc, "Ana");
        mvc.perform(json(post("/api/auth/registro"),
                        "{\"nombre\":\"Otra\",\"email\":\"%s\",\"password\":\"%s\"}".formatted(ana.email(), PASSWORD)))
                .andExpect(status().isConflict());
    }

    @Test
    void unaContrasenaDebilSeRechaza() throws Exception {
        mvc.perform(json(post("/api/auth/registro"),
                        "{\"nombre\":\"Luis\",\"email\":\"%s\",\"password\":\"12345\"}".formatted(ClienteDePrueba.emailUnico("debil"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data.password").exists());
    }

    @Test
    void cincoIntentosFallidosBloqueanLaCuenta() throws Exception {
        Sesion ana = ClienteDePrueba.registrar(mvc, "Bloqueo");
        String malo = "{\"email\":\"%s\",\"password\":\"incorrecta123\"}".formatted(ana.email());
        for (int i = 0; i < 5; i++) {
            mvc.perform(json(post("/api/auth/login"), malo)).andExpect(status().isUnauthorized());
        }
        mvc.perform(json(post("/api/auth/login"), "{\"email\":\"%s\",\"password\":\"%s\"}".formatted(ana.email(), PASSWORD)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("15 minutos")));
    }

    @Test
    void sinTokenNoSeVeLaCuentaYConTokenSi() throws Exception {
        Sesion ana = ClienteDePrueba.registrar(mvc, "Yo");
        mvc.perform(get("/api/yo")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/yo").header("Authorization", "Bearer basura")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/yo").with(ana.auth()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(ana.id().toString()));
    }

    @Test
    void elRefreshRotaYReusarloFueraDelMargenCierraLaSesion() throws Exception {
        String email = ClienteDePrueba.emailUnico("refresh");
        MvcResult registro = mvc.perform(json(post("/api/auth/registro"),
                        "{\"nombre\":\"Refresh\",\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, PASSWORD)))
                .andExpect(status().isCreated()).andReturn();
        Cookie primera = registro.getResponse().getCookie("tm_refresh");

        MvcResult renovado = mvc.perform(post("/api/auth/refresh").cookie(primera).with(ClienteDePrueba.ipAleatoria()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken").exists())
                .andReturn();
        Cookie segunda = renovado.getResponse().getCookie("tm_refresh");
        assertThat(segunda).isNotNull();
        assertThat(segunda.getValue()).isNotEqualTo(primera.getValue());

        // Dentro del margen (otra pestaña): acceso sin cookie nueva.
        MvcResult margen = mvc.perform(post("/api/auth/refresh").cookie(primera).with(ClienteDePrueba.ipAleatoria()))
                .andExpect(status().isOk()).andReturn();
        assertThat(margen.getResponse().getCookie("tm_refresh")).isNull();

        // Tras cerrar sesión, el token viejo ya no sirve, ni siquiera dentro del margen.
        mvc.perform(post("/api/auth/logout").cookie(segunda)).andExpect(status().isOk());
        mvc.perform(post("/api/auth/refresh").cookie(primera).with(ClienteDePrueba.ipAleatoria()))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/refresh").cookie(segunda).with(ClienteDePrueba.ipAleatoria()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void elPerfilPublicoSeVeSinSesionYSeEditaConSesion() throws Exception {
        Sesion ana = ClienteDePrueba.registrar(mvc, "Perfil");
        mvc.perform(json(put("/api/yo/perfil"), "{\"nombre\":\"Ana Perfil\",\"bio\":\"Guía en Taquile\",\"idiomas\":[\"ES\",\"qu\",\"klingon\"],\"ciudad\":\"Puno\"}")
                        .with(ana.auth()))
                .andExpect(status().isOk());
        mvc.perform(get("/api/usuarios/" + ana.id()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.nombre").value("Ana Perfil"))
                .andExpect(jsonPath("$.data.idiomas.length()").value(2))
                .andExpect(jsonPath("$.data.email").doesNotExist());
    }

    @Test
    void cambiarLaContrasenaInvalidaLosTokensAnteriores() throws Exception {
        Sesion ana = ClienteDePrueba.registrar(mvc, "Cambio");
        Thread.sleep(1100); // el iat del JWT va en segundos
        mvc.perform(json(post("/api/auth/password/cambiar"), "{\"actual\":\"%s\",\"nueva\":\"chucuito2026Puno\"}".formatted(PASSWORD))
                        .with(ana.auth()))
                .andExpect(status().isOk());
        mvc.perform(get("/api/yo").with(ana.auth())).andExpect(status().isUnauthorized());
        ClienteDePrueba.entrar(mvc, ana.email(), "chucuito2026Puno");
    }

    @Test
    void soloElAdminGestionaUsuariosYSuspenderCortaElAcceso() throws Exception {
        Sesion admin = ClienteDePrueba.registrar(mvc, "Admin");
        identidad.asignarRol(admin.id(), Roles.ADMIN, admin.id());
        Sesion viajero = ClienteDePrueba.registrar(mvc, "Suspendido");

        mvc.perform(get("/api/admin/usuarios").with(viajero.auth())).andExpect(status().isForbidden());
        mvc.perform(get("/api/admin/usuarios").param("texto", viajero.email()).with(admin.auth()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1));

        mvc.perform(json(post("/api/admin/usuarios/" + viajero.id() + "/suspender"), "{\"motivo\":\"Prueba\"}").with(admin.auth()))
                .andExpect(status().isOk());
        mvc.perform(get("/api/yo").with(viajero.auth())).andExpect(status().isUnauthorized());
        mvc.perform(json(post("/api/auth/login"), "{\"email\":\"%s\",\"password\":\"%s\"}".formatted(viajero.email(), PASSWORD)))
                .andExpect(status().isForbidden());

        mvc.perform(post("/api/admin/usuarios/" + viajero.id() + "/reactivar").with(admin.auth())).andExpect(status().isOk());
        ClienteDePrueba.entrar(mvc, viajero.email(), PASSWORD);

        mvc.perform(json(post("/api/admin/usuarios/" + admin.id() + "/suspender"), "{\"motivo\":\"Yo mismo\"}").with(admin.auth()))
                .andExpect(status().isBadRequest());
    }

    @Test
    void elLimiteDeIntentosFrenaElEnvioMasivoDeCorreos() throws Exception {
        String cuerpo = "{\"email\":\"%s\"}".formatted(ClienteDePrueba.emailUnico("nadie"));
        String ip = "192.0.2." + (int) (Math.random() * 250 + 1);
        for (int i = 0; i < 5; i++) {
            mvc.perform(post("/api/auth/password/olvido").contentType("application/json").content(cuerpo)
                            .with(r -> { r.setRemoteAddr(ip); return r; }))
                    .andExpect(status().isOk());
        }
        mvc.perform(post("/api/auth/password/olvido").contentType("application/json").content(cuerpo)
                        .with(r -> { r.setRemoteAddr(ip); return r; }))
                .andExpect(status().isTooManyRequests());
    }
}
