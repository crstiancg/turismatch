package pe.turismomach.solicitudes;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import pe.turismomach.TestcontainersConfiguration;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.ofertas.OfertasApi;
import pe.turismomach.soporte.ClienteDePrueba;
import pe.turismomach.soporte.ClienteDePrueba.Sesion;
import pe.turismomach.soporte.Escenarios;

import java.time.Duration;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static pe.turismomach.soporte.ClienteDePrueba.json;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class SolicitudesTest {

    @Autowired
    WebApplicationContext context;

    @Autowired
    IdentidadApi identidad;

    @Autowired
    OfertasApi ofertas;

    @Autowired
    JdbcTemplate jdbc;

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    String solicitar(Sesion viajero, UUID oferta, int personas, int estadoEsperado) throws Exception {
        return mvc.perform(json(post("/api/solicitudes"), "{\"ofertaId\":\"%s\",\"personas\":%d,\"mensaje\":\"¡Hola!\"}"
                        .formatted(oferta, personas)).with(viajero.auth()))
                .andExpect(status().is(estadoEsperado))
                .andReturn().getResponse().getContentAsString();
    }

    @Test
    void elCicloCompletoDeUnaSolicitudConSusAvisos() throws Exception {
        Sesion admin = Escenarios.admin(mvc, identidad);
        Sesion anfitrion = Escenarios.anfitrion(mvc, admin);
        Sesion ana = ClienteDePrueba.registrar(mvc, "Ana");
        Sesion luis = ClienteDePrueba.registrar(mvc, "Luis");
        UUID oferta = Escenarios.ofertaPublicada(mvc, anfitrion, 3, Duration.ofDays(2));

        String id = JsonPath.read(solicitar(ana, oferta, 2, 201), "$.data.id");
        solicitar(ana, oferta, 1, 409); // ya tiene una viva
        solicitar(anfitrion, oferta, 1, 400); // su propia oferta

        // El anfitrión recibe el aviso (el listener corre tras el commit).
        await().atMost(Duration.ofSeconds(5)).untilAsserted(() ->
                mvc.perform(get("/api/notificaciones").with(anfitrion.auth()))
                        .andExpect(jsonPath("$.data.content[*].tipo", hasItem("SOLICITUD_RECIBIDA"))));

        mvc.perform(post("/api/solicitudes/" + id + "/aceptar").with(luis.auth())).andExpect(status().isForbidden());
        mvc.perform(post("/api/solicitudes/" + id + "/aceptar").with(anfitrion.auth()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.estado").value("ACEPTADA"));
        assertThat(ofertas.resumen(oferta).orElseThrow().cuposDisponibles()).isEqualTo(1);

        solicitar(luis, oferta, 2, 409); // solo queda 1 cupo
        mvc.perform(get("/api/solicitudes/mias").param("estado", "ACEPTADA").with(ana.auth()))
                .andExpect(jsonPath("$.data.content[0].oferta.titulo").value("Tejidos de Taquile"));

        // Cancelar una aceptada devuelve los cupos.
        mvc.perform(json(post("/api/solicitudes/" + id + "/cancelar"), "{}").with(ana.auth())).andExpect(status().isOk());
        assertThat(ofertas.resumen(oferta).orElseThrow().cuposDisponibles()).isEqualTo(3);

        await().atMost(Duration.ofSeconds(5)).untilAsserted(() ->
                mvc.perform(get("/api/notificaciones/no-leidas").with(ana.auth()))
                        .andExpect(jsonPath("$.data.noLeidas").value(2))); // bienvenida + aceptada
        mvc.perform(post("/api/notificaciones/leer-todas").with(ana.auth())).andExpect(status().isOk());
        mvc.perform(get("/api/notificaciones/no-leidas").with(ana.auth())).andExpect(jsonPath("$.data.noLeidas").value(0));
    }

    @Test
    void elGrupoMuestraSoloALosAceptadosYElPedidoPropio() throws Exception {
        Sesion admin = Escenarios.admin(mvc, identidad);
        Sesion anfitrion = Escenarios.anfitrion(mvc, admin);
        Sesion ana = ClienteDePrueba.registrar(mvc, "Ana");
        Sesion luis = ClienteDePrueba.registrar(mvc, "Luis");
        Sesion eva = ClienteDePrueba.registrar(mvc, "Eva");
        UUID oferta = Escenarios.ofertaPublicada(mvc, anfitrion, 6, Duration.ofDays(2));
        String deAna = JsonPath.read(solicitar(ana, oferta, 2, 201), "$.data.id");
        solicitar(luis, oferta, 1, 201); // pendiente: no aparece en el grupo
        mvc.perform(post("/api/solicitudes/" + deAna + "/aceptar").with(anfitrion.auth())).andExpect(status().isOk());

        String grupo = "/api/solicitudes/oferta/" + oferta + "/grupo";
        mvc.perform(get(grupo)).andExpect(status().isUnauthorized());
        mvc.perform(get(grupo).with(eva.auth()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.van.length()").value(1))
                .andExpect(jsonPath("$.data.van[0].persona.id").value(ana.id().toString()))
                .andExpect(jsonPath("$.data.van[0].personas").value(2))
                .andExpect(jsonPath("$.data.personas").value(2))
                .andExpect(jsonPath("$.data.mia").doesNotExist());
        mvc.perform(get(grupo).with(luis.auth()))
                .andExpect(jsonPath("$.data.mia.estado").value("PENDIENTE"))
                .andExpect(jsonPath("$.data.mia.personas").value(1));
    }

    @Test
    void cancelarLaOfertaCancelaSusSolicitudesYAvisaAlViajero() throws Exception {
        Sesion admin = Escenarios.admin(mvc, identidad);
        Sesion anfitrion = Escenarios.anfitrion(mvc, admin);
        Sesion ana = ClienteDePrueba.registrar(mvc, "Ana");
        UUID oferta = Escenarios.ofertaPublicada(mvc, anfitrion, 4, Duration.ofDays(2));
        String id = JsonPath.read(solicitar(ana, oferta, 1, 201), "$.data.id");

        mvc.perform(json(post("/api/ofertas/" + oferta + "/cancelar"), "{\"motivo\":\"Oleaje fuerte en el lago.\"}").with(anfitrion.auth()))
                .andExpect(status().isOk());

        await().atMost(Duration.ofSeconds(5)).untilAsserted(() -> {
            mvc.perform(get("/api/solicitudes/mias").with(ana.auth()))
                    .andExpect(jsonPath("$.data.content[?(@.id == '" + id + "')].estado", hasItem("CANCELADA")));
            mvc.perform(get("/api/notificaciones").with(ana.auth()))
                    .andExpect(jsonPath("$.data.content[*].tipo", hasItem("SOLICITUD_CANCELADA_POR_OFERTA")));
        });
    }

    @Test
    void soloSeCompletaDespuesDeQueEmpiece() throws Exception {
        Sesion admin = Escenarios.admin(mvc, identidad);
        Sesion anfitrion = Escenarios.anfitrion(mvc, admin);
        Sesion ana = ClienteDePrueba.registrar(mvc, "Ana");
        UUID oferta = Escenarios.ofertaPublicada(mvc, anfitrion, 2, Duration.ofDays(1));
        String id = JsonPath.read(solicitar(ana, oferta, 1, 201), "$.data.id");
        mvc.perform(post("/api/solicitudes/" + id + "/aceptar").with(anfitrion.auth())).andExpect(status().isOk());

        mvc.perform(post("/api/solicitudes/" + id + "/completar").with(anfitrion.auth())).andExpect(status().isConflict());
        // Simula que la experiencia ya ocurrió.
        jdbc.update("update oferta set inicio = now() - interval '1 day' where id = ?", oferta);
        mvc.perform(post("/api/solicitudes/" + id + "/completar").with(anfitrion.auth()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.estado").value("COMPLETADA"));
        mvc.perform(json(post("/api/solicitudes/" + id + "/cancelar"), "{}").with(ana.auth())).andExpect(status().isConflict());
    }
}
