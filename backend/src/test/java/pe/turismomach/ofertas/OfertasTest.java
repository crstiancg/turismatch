package pe.turismomach.ofertas;

import com.jayway.jsonpath.JsonPath;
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
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static pe.turismomach.soporte.ClienteDePrueba.json;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class OfertasTest {

    @Autowired
    WebApplicationContext context;

    @Autowired
    IdentidadApi identidad;

    @Autowired
    OfertasApi ofertas;

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    @Test
    void unAnfitrionPublicaYLaOfertaApareceEnElLugar() throws Exception {
        Sesion admin = Escenarios.admin(mvc, identidad);
        Sesion anfitrion = Escenarios.anfitrion(mvc, admin);
        UUID id = Escenarios.ofertaPublicada(mvc, anfitrion, 4, Duration.ofDays(3));

        mvc.perform(get("/api/ofertas").param("lugar", "isla-taquile").param("tamano", "50"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[*].id", hasItem(id.toString())));
        mvc.perform(get("/api/ofertas/" + id))
                .andExpect(jsonPath("$.data.precioPen").value(80))
                .andExpect(jsonPath("$.data.lugar.zonaHoraria").value("America/Lima"))
                .andExpect(jsonPath("$.data.cuposDisponibles").value(4));
        // Cerca de Taquile (en el lago) sí; cerca de Lampa (a 100 km) no.
        mvc.perform(get("/api/ofertas").param("lat", "-15.77").param("lng", "-69.68").param("radioKm", "10").param("tamano", "50"))
                .andExpect(jsonPath("$.data.content[*].id", hasItem(id.toString())));
        mvc.perform(get("/api/ofertas").param("lat", "-15.3637").param("lng", "-70.3660").param("radioKm", "10").param("tamano", "50"))
                .andExpect(jsonPath("$.data.content[*].id", not(hasItem(id.toString()))));
        mvc.perform(get("/api/ofertas/mias").with(anfitrion.auth()))
                .andExpect(jsonPath("$.data.content[*].id", hasItem(id.toString())));
        // Por región (Taquile está en Puno) y por categoría (la salida es de cultura y comunidades).
        mvc.perform(get("/api/ofertas").param("region", "puno").param("tamano", "50"))
                .andExpect(jsonPath("$.data.content[*].id", hasItem(id.toString())));
        mvc.perform(get("/api/ofertas").param("region", "cusco").param("tamano", "50"))
                .andExpect(jsonPath("$.data.content[*].id", not(hasItem(id.toString()))));
        mvc.perform(get("/api/ofertas").param("categoria", "comunidades").param("tamano", "50"))
                .andExpect(jsonPath("$.data.content[*].id", hasItem(id.toString())));
        mvc.perform(get("/api/ofertas").param("categoria", "playa").param("tamano", "50"))
                .andExpect(jsonPath("$.data.content[*].id", not(hasItem(id.toString()))));
    }

    @Test
    void ofertasALaMismaHoraNoSeRepitenNiSePierdenEntrePaginas() throws Exception {
        Sesion admin = Escenarios.admin(mvc, identidad);
        Sesion anfitrion = Escenarios.anfitrion(mvc, admin);
        // Una hora lejana y al azar para que solo entren estas ofertas en la ventana de búsqueda.
        Instant inicio = Instant.now().plus(Duration.ofDays(200 + (long) (Math.random() * 100))).truncatedTo(ChronoUnit.HOURS);
        Set<String> creadas = new HashSet<>();
        for (int i = 0; i < 4; i++) creadas.add(Escenarios.ofertaPublicada(mvc, anfitrion, 2, inicio).toString());

        List<String> vistas = new ArrayList<>();
        for (int pagina = 0; pagina < 4; pagina++) {
            String cuerpo = mvc.perform(get("/api/ofertas").param("desde", inicio.minusSeconds(60).toString())
                            .param("hasta", inicio.plusSeconds(60).toString())
                            .param("pagina", String.valueOf(pagina)).param("tamano", "1"))
                    .andExpect(status().isOk())
                    .andReturn().getResponse().getContentAsString();
            vistas.addAll(JsonPath.read(cuerpo, "$.data.content[*].id"));
        }
        assertThat(vistas).doesNotHaveDuplicates().containsExactlyInAnyOrderElementsOf(creadas);
    }

    @Test
    void unViajeroNoPublicaYUnAnfitrionNoTocaOfertasAjenas() throws Exception {
        Sesion admin = Escenarios.admin(mvc, identidad);
        Sesion duena = Escenarios.anfitrion(mvc, admin);
        Sesion otra = Escenarios.anfitrion(mvc, admin);
        Sesion viajero = ClienteDePrueba.registrar(mvc, "Viajero");
        UUID id = Escenarios.ofertaPublicada(mvc, duena, 4, Duration.ofDays(2));

        String valida = """
                {"lugarId":"%s","titulo":"Tejidos de Taquile","descripcion":"Recorrido por la isla y visita a una familia tejedora.",
                 "inicio":"%s","duracionMin":240,"cuposTotales":2,"precioPen":0,"puntoEncuentro":"Puerto de Puno","idiomas":["es"],"categorias":["cultura"]}"""
                .formatted(Escenarios.TAQUILE, Instant.now().plus(Duration.ofDays(2)));
        mvc.perform(json(post("/api/ofertas"), valida).with(viajero.auth())).andExpect(status().isForbidden());
        mvc.perform(json(post("/api/ofertas/" + id + "/cancelar"), "{\"motivo\":\"No es mía\"}").with(otra.auth()))
                .andExpect(status().isNotFound());
        mvc.perform(get("/api/ofertas/mias").with(viajero.auth())).andExpect(status().isForbidden());
        mvc.perform(get("/api/ofertas/mias")).andExpect(status().isUnauthorized());
    }

    @Test
    void lasReglasDeFechaYCuposSeRespetan() throws Exception {
        Sesion admin = Escenarios.admin(mvc, identidad);
        Sesion anfitrion = Escenarios.anfitrion(mvc, admin);
        // Menos de 2 horas de anticipación: no se publica.
        org.junit.jupiter.api.Assertions.assertThrows(AssertionError.class,
                () -> Escenarios.ofertaPublicada(mvc, anfitrion, 2, Duration.ofMinutes(30)));

        UUID id = Escenarios.ofertaPublicada(mvc, anfitrion, 3, Duration.ofDays(1));
        assertThat(ofertas.reservarCupos(id, 2)).isTrue();
        String menosCupos = """
                {"lugarId":"%s","titulo":"Tejidos de Taquile","descripcion":"Recorrido por la isla y visita a una familia tejedora.",
                 "inicio":"%s","duracionMin":240,"cuposTotales":1,"precioPen":80,"puntoEncuentro":"Puerto de Puno","idiomas":["es"],"categorias":["cultura"]}"""
                .formatted(Escenarios.TAQUILE, Instant.now().plus(Duration.ofDays(1)));
        mvc.perform(json(put("/api/ofertas/" + id), menosCupos).with(anfitrion.auth())).andExpect(status().isBadRequest());

        mvc.perform(json(post("/api/ofertas/" + id + "/cancelar"), "{\"motivo\":\"Lluvia fuerte en el lago.\"}").with(anfitrion.auth()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.estado").value("CANCELADA"));
        assertThat(ofertas.reservarCupos(id, 1)).isFalse();
    }

    @Test
    void reservasSimultaneasNuncaSobrepasanLosCupos() throws Exception {
        Sesion admin = Escenarios.admin(mvc, identidad);
        Sesion anfitrion = Escenarios.anfitrion(mvc, admin);
        UUID id = Escenarios.ofertaPublicada(mvc, anfitrion, 3, Duration.ofDays(5));

        try (ExecutorService hilos = Executors.newFixedThreadPool(10)) {
            Callable<Boolean> reservar = () -> ofertas.reservarCupos(id, 1);
            var resultados = hilos.invokeAll(IntStream.range(0, 10).mapToObj(i -> reservar).toList());
            long exitosas = 0;
            for (Future<Boolean> r : resultados) if (r.get()) exitosas++;
            assertThat(exitosas).isEqualTo(3);
        }
        assertThat(ofertas.resumen(id).orElseThrow().cuposDisponibles()).isZero();
        ofertas.liberarCupos(id, 5);
        assertThat(ofertas.resumen(id).orElseThrow().cuposDisponibles()).isEqualTo(3);
    }
}
