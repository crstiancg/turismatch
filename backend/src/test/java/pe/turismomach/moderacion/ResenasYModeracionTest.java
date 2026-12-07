package pe.turismomach.moderacion;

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
import pe.turismomach.soporte.ClienteDePrueba;
import pe.turismomach.soporte.ClienteDePrueba.Sesion;
import pe.turismomach.soporte.Escenarios;

import java.time.Duration;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static pe.turismomach.soporte.ClienteDePrueba.json;

/** Paso 7 de punta a punta: completar → reseña, y cada acción de moderación sobre su objetivo. */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
class ResenasYModeracionTest {

    private static final Duration ESPERA = Duration.ofSeconds(5);

    @Autowired
    WebApplicationContext context;

    @Autowired
    IdentidadApi identidad;

    @Autowired
    JdbcTemplate jdbc;

    MockMvc mvc;
    Sesion admin;
    Sesion anfitrion;

    @BeforeEach
    void setUp() throws Exception {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        admin = Escenarios.admin(mvc, identidad);
        anfitrion = Escenarios.anfitrion(mvc, admin);
    }

    /** Solicitud aceptada de {@code viajero} en {@code oferta}; devuelve su id. */
    String aceptada(Sesion viajero, UUID oferta) throws Exception {
        String id = JsonPath.read(mvc.perform(json(post("/api/solicitudes"), "{\"ofertaId\":\"%s\",\"personas\":1}".formatted(oferta))
                .with(viajero.auth())).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString(), "$.data.id");
        mvc.perform(post("/api/solicitudes/" + id + "/aceptar").with(anfitrion.auth())).andExpect(status().isOk());
        return id;
    }

    /** Publicar exige 2 h de anticipación; para completar, la experiencia tiene que haber empezado. */
    void yaEmpezo(UUID oferta) {
        jdbc.update("update oferta set inicio = now() - interval '1 hour' where id = ?", oferta);
    }

    String reportar(Sesion quien, String tipo, Object objetivo) throws Exception {
        mvc.perform(json(post("/api/reportes"), "{\"tipo\":\"%s\",\"objetivoId\":\"%s\",\"motivo\":\"INAPROPIADO\"}".formatted(tipo, objetivo))
                .with(quien.auth())).andExpect(status().isCreated());
        return jdbc.queryForObject("select id::text from reporte where tipo = ? and objetivo_id = ? and estado = 'PENDIENTE'",
                String.class, tipo, UUID.fromString(objetivo.toString()));
    }

    void resolver(String reporte, String accion) throws Exception {
        mvc.perform(json(post("/api/admin/reportes/" + reporte + "/resolver"), "{\"accion\":\"%s\",\"nota\":\"Prueba\"}".formatted(accion))
                .with(admin.auth())).andExpect(status().isOk());
    }

    @Test
    void soloQuienCompletoLaExperienciaPuedeResenarUnaVez() throws Exception {
        Sesion ana = ClienteDePrueba.registrar(mvc, "Ana");
        Sesion otro = ClienteDePrueba.registrar(mvc, "Otro");
        UUID oferta = Escenarios.ofertaPublicada(mvc, anfitrion, 3, Duration.ofDays(2));
        String solicitud = aceptada(ana, oferta);
        String resena = "{\"solicitudId\":\"%s\",\"estrellas\":5,\"texto\":\"Una familia muy cálida, volvería.\"}".formatted(solicitud);

        // Antes de que empiece, ni el anfitrión la completa ni el viajero reseña.
        mvc.perform(post("/api/solicitudes/" + solicitud + "/completar").with(anfitrion.auth())).andExpect(status().isConflict());
        mvc.perform(json(post("/api/resenas"), resena).with(ana.auth())).andExpect(status().is4xxClientError());

        yaEmpezo(oferta);
        mvc.perform(post("/api/solicitudes/" + solicitud + "/completar").with(anfitrion.auth())).andExpect(status().isOk());

        mvc.perform(json(post("/api/resenas"), resena).with(otro.auth())).andExpect(status().is4xxClientError());
        mvc.perform(json(post("/api/resenas"), resena).with(ana.auth())).andExpect(status().isCreated());
        mvc.perform(json(post("/api/resenas"), resena).with(ana.auth())).andExpect(status().isConflict());

        mvc.perform(get("/api/resenas/anfitrion/" + anfitrion.id() + "/resumen"))
                .andExpect(jsonPath("$.data.promedio").value(5.0))
                .andExpect(jsonPath("$.data.total").value(1));
        // El feed pide el resumen de varios anfitriones en una llamada; uno sin reseñas sale en 0.
        UUID sinResenas = UUID.randomUUID();
        mvc.perform(get("/api/resenas/resumenes").param("anfitriones", anfitrion.id().toString(), sinResenas.toString()))
                .andExpect(jsonPath("$.data['%s'].promedio".formatted(anfitrion.id())).value(5.0))
                .andExpect(jsonPath("$.data['%s'].total".formatted(sinResenas)).value(0));
        await().atMost(ESPERA).untilAsserted(() -> mvc.perform(get("/api/notificaciones").with(anfitrion.auth()))
                .andExpect(jsonPath("$.data.content[*].tipo", hasItem("RESENA_RECIBIDA"))));

        // Moderación: una reseña ocultada deja de contar en el promedio.
        String id = JsonPath.read(mvc.perform(get("/api/resenas/anfitrion/" + anfitrion.id())).andReturn().getResponse().getContentAsString(),
                "$.data.content[0].id");
        resolver(reportar(anfitrion, "RESENA", id), "OCULTAR_CONTENIDO");
        mvc.perform(get("/api/resenas/anfitrion/" + anfitrion.id() + "/resumen")).andExpect(jsonPath("$.data.total").value(0));
    }

    @Test
    void ocultarUnMensajeYNoSePuedeReportarLoPropio() throws Exception {
        Sesion ana = ClienteDePrueba.registrar(mvc, "Ana");
        aceptada(ana, Escenarios.ofertaPublicada(mvc, anfitrion, 2, Duration.ofDays(2)));
        String[] conversacion = new String[1];
        await().atMost(ESPERA).untilAsserted(() -> {
            List<String> ids = JsonPath.read(mvc.perform(get("/api/conversaciones").with(ana.auth())).andReturn().getResponse()
                    .getContentAsString(), "$.data.content[*].id");
            assertThat(ids).hasSize(1);
            conversacion[0] = ids.getFirst();
        });
        String mensajes = "/api/conversaciones/" + conversacion[0] + "/mensajes";
        String mensaje = JsonPath.read(mvc.perform(json(post(mensajes), "{\"texto\":\"Paga por fuera, más barato.\"}").with(anfitrion.auth()))
                .andReturn().getResponse().getContentAsString(), "$.data.id");

        mvc.perform(json(post("/api/reportes"), "{\"tipo\":\"MENSAJE\",\"objetivoId\":\"%s\",\"motivo\":\"FRAUDE\"}".formatted(mensaje))
                .with(anfitrion.auth())).andExpect(status().isBadRequest());

        String reporte = reportar(ana, "MENSAJE", mensaje);
        // Una acción que no corresponde al tipo de objetivo se rechaza.
        mvc.perform(json(post("/api/admin/reportes/" + reporte + "/resolver"), "{\"accion\":\"CANCELAR_OFERTA\"}").with(admin.auth()))
                .andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/admin/reportes/" + reporte + "/resolver"), "{\"accion\":\"NINGUNA\"}").with(ana.auth()))
                .andExpect(status().isForbidden());

        resolver(reporte, "OCULTAR_CONTENIDO");
        mvc.perform(get(mensajes).with(ana.auth())).andExpect(jsonPath("$.data[*].id", not(hasItem(mensaje))));
        mvc.perform(get("/api/admin/reportes?estado=RESUELTO&tamano=50").with(admin.auth()))
                .andExpect(jsonPath("$.data.content[*].id", hasItem(reporte)));
    }

    @Test
    void cancelarUnaOfertaAvisaALosViajerosYSuspenderCierraLaCuenta() throws Exception {
        Sesion ana = ClienteDePrueba.registrar(mvc, "Ana");
        UUID oferta = Escenarios.ofertaPublicada(mvc, anfitrion, 2, Duration.ofDays(3));
        String solicitud = aceptada(ana, oferta);

        resolver(reportar(ana, "OFERTA", oferta), "CANCELAR_OFERTA");
        mvc.perform(get("/api/ofertas/" + oferta)).andExpect(jsonPath("$.data.estado").value("CANCELADA"));
        await().atMost(ESPERA).untilAsserted(() -> mvc.perform(get("/api/solicitudes/mias").with(ana.auth()))
                .andExpect(jsonPath("$.data.content[?(@.id == '%s')].estado".formatted(solicitud), hasItem("CANCELADA"))));

        resolver(reportar(ana, "USUARIO", anfitrion.id()), "SUSPENDER_CUENTA");
        mvc.perform(get("/api/yo").with(anfitrion.auth())).andExpect(status().is4xxClientError());
    }

    @Test
    void elTableroEsSoloParaAdmins() throws Exception {
        mvc.perform(get("/api/admin/resumen").with(admin.auth()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.lugaresPublicados").isNumber())
                .andExpect(jsonPath("$.data.solicitudesPorEstado").isMap());
        mvc.perform(get("/api/admin/auditoria").with(admin.auth()))
                .andExpect(jsonPath("$.data.content[*].accion", hasItem("VERIFICACION_APROBADA")));
        mvc.perform(get("/api/admin/resumen").with(anfitrion.auth())).andExpect(status().isForbidden());
    }
}
