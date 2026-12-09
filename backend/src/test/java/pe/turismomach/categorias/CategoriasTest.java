package pe.turismomach.categorias;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import pe.turismomach.TestcontainersConfiguration;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.soporte.ClienteDePrueba;
import pe.turismomach.soporte.ClienteDePrueba.Sesion;
import pe.turismomach.soporte.Escenarios;

import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static pe.turismomach.soporte.ClienteDePrueba.json;

/** Categorías (panel y lista pública), gustos de bienvenida y el inicio "Para ti". */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
class CategoriasTest {

    private static final String CATEGORIA = """
            {"nombre":"%s","nombreEn":"Birdwatching","detalle":"Aves al amanecer","detalleEn":null,
             "color":"SELVA","orden":500,"activa":%s}""";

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
    void laListaPublicaTraeLasCategoriasSembradasSinSesion() throws Exception {
        mvc.perform(get("/api/categorias"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[*].codigo", hasItem("montana")))
                .andExpect(jsonPath("$.data[*].codigo", hasItem("gastronomia")));
    }

    @Test
    void elAdminCreaYEscondeUnaCategoriaYDejaDeSerPublica() throws Exception {
        Sesion admin = Escenarios.admin(mvc, identidad);
        String nombre = "Aves " + UUID.randomUUID().toString().substring(0, 6);
        String codigo = com.jayway.jsonpath.JsonPath.read(mvc.perform(json(post("/api/admin/categorias"), CATEGORIA.formatted(nombre, true))
                        .with(admin.auth()))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString(), "$.data.codigo");

        mvc.perform(get("/api/categorias")).andExpect(jsonPath("$.data[*].codigo", hasItem(codigo)));

        mvc.perform(json(put("/api/admin/categorias/" + codigo), CATEGORIA.formatted(nombre, false)).with(admin.auth()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.activa").value(false));
        mvc.perform(get("/api/categorias")).andExpect(jsonPath("$.data[*].codigo", not(hasItem(codigo))));
        mvc.perform(get("/api/admin/categorias").with(admin.auth())).andExpect(jsonPath("$.data[*].codigo", hasItem(codigo)));
    }

    @Test
    void unViajeroNoGestionaCategorias() throws Exception {
        Sesion viajero = ClienteDePrueba.registrar(mvc, "Curioso");
        mvc.perform(json(post("/api/admin/categorias"), CATEGORIA.formatted("Intento", true)).with(viajero.auth()))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/admin/categorias")).andExpect(status().isUnauthorized());
    }

    @Test
    void laBienvenidaQuedaPendienteHastaQueCuentaSusGustos() throws Exception {
        Sesion viajera = ClienteDePrueba.registrar(mvc, "Nueva");
        mvc.perform(get("/api/yo").with(viajera.auth())).andExpect(jsonPath("$.data.bienvenidaPendiente").value(true));

        mvc.perform(json(put("/api/yo/gustos"), """
                        {"pais":"PE","region":"arequipa","intereses":["montana","gastronomia","fotografia"]}""")
                        .with(viajera.auth()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.region").value("arequipa"));

        mvc.perform(get("/api/yo").with(viajera.auth())).andExpect(jsonPath("$.data.bienvenidaPendiente").value(false));
        mvc.perform(get("/api/usuarios/" + viajera.id()))
                .andExpect(jsonPath("$.data.intereses", hasItem("gastronomia")))
                .andExpect(jsonPath("$.data.pais").value("PE"));
    }

    @Test
    void losGustosSeValidan() throws Exception {
        Sesion viajero = ClienteDePrueba.registrar(mvc, "Validado");
        mvc.perform(json(put("/api/yo/gustos"), """
                        {"pais":"PE","region":"arequipa","intereses":["montana","gastronomia"]}""").with(viajero.auth()))
                .andExpect(status().isBadRequest());
        mvc.perform(json(put("/api/yo/gustos"), """
                        {"pais":"PE","region":null,"intereses":["montana","gastronomia","arte"]}""").with(viajero.auth()))
                .andExpect(status().isBadRequest());
        mvc.perform(json(put("/api/yo/gustos"), """
                        {"pais":"AR","region":null,"intereses":["montana","gastronomia","no-existe"]}""").with(viajero.auth()))
                .andExpect(status().isBadRequest());
        mvc.perform(json(put("/api/yo/gustos"), """
                        {"pais":"ZZ","region":null,"intereses":["montana","gastronomia","arte"]}""").with(viajero.auth()))
                .andExpect(status().isBadRequest());
        mvc.perform(json(put("/api/yo/gustos"), """
                        {"pais":"AR","region":"cusco","intereses":["montana","gastronomia","arte"]}""").with(viajero.auth()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.region").doesNotExist());
    }

    @Test
    void paraTiPoneArribaLaSalidaQueVaConSusGustos() throws Exception {
        Sesion admin = Escenarios.admin(mvc, identidad);
        Sesion anfitrion = Escenarios.anfitrion(mvc, admin);
        Instant pronto = Instant.now().plus(Duration.ofDays(3)).truncatedTo(ChronoUnit.MINUTES);
        Escenarios.ofertaPublicada(mvc, anfitrion, 4, pronto, "cultura");
        UUID playa = Escenarios.ofertaPublicada(mvc, anfitrion, 4, pronto.plus(Duration.ofDays(60)), "playa");

        Sesion viajero = ClienteDePrueba.registrar(mvc, "Playero");
        mvc.perform(json(put("/api/yo/gustos"), """
                        {"pais":"PE","region":"lima","intereses":["playa","relax","deporte"]}""").with(viajero.auth()))
                .andExpect(status().isOk());

        mvc.perform(get("/api/ofertas/para-ti").with(viajero.auth()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].id").value(playa.toString()));
        mvc.perform(get("/api/ofertas/para-ti")).andExpect(status().isUnauthorized());
    }

    @Test
    void unaSalidaNecesitaCategoriasDeLaLista() throws Exception {
        Sesion admin = Escenarios.admin(mvc, identidad);
        Sesion anfitrion = Escenarios.anfitrion(mvc, admin);
        mvc.perform(json(post("/api/ofertas"), """
                        {"lugarId":"%s","titulo":"Tejidos de Taquile","descripcion":"Recorrido por la isla y visita a una familia tejedora.",
                         "inicio":"%s","duracionMin":240,"cuposTotales":4,"precioPen":80,"puntoEncuentro":"Puerto de Puno",
                         "idiomas":["es"],"categorias":["inventada"]}""".formatted(Escenarios.TAQUILE,
                        Instant.now().plus(Duration.ofDays(5)).truncatedTo(ChronoUnit.MINUTES))).with(anfitrion.auth()))
                .andExpect(status().isBadRequest());
    }
}
