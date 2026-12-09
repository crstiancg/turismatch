package pe.turismomach.publicaciones;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import pe.turismomach.TestcontainersConfiguration;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.soporte.ClienteDePrueba;
import pe.turismomach.soporte.ClienteDePrueba.Sesion;
import pe.turismomach.soporte.Escenarios;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static pe.turismomach.soporte.ClienteDePrueba.json;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class PublicacionesTest {

    static final byte[] JPEG = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 5, 5, 5, 5};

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

    MockMultipartHttpServletRequestBuilder conFotos(int cuantas) {
        MockMultipartHttpServletRequestBuilder req = multipart("/api/publicaciones");
        for (int i = 0; i < cuantas; i++) req.file(new MockMultipartFile("fotos", "foto-" + i + ".jpg", "image/jpeg", JPEG));
        return req;
    }

    String publicar(Sesion quien, String texto) throws Exception {
        String creada = mvc.perform(conFotos(2).param("texto", texto).param("lugarId", Escenarios.TAQUILE).with(quien.auth()))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(creada, "$.data.id");
    }

    @Test
    void unAnfitrionPublicaFotosQueSeVenEnSuPerfilSinSesion() throws Exception {
        String id = publicar(anfitrion, "  Con el grupo del jueves en la plaza.  ");

        mvc.perform(get("/api/publicaciones").param("anfitrion", anfitrion.id().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].id").value(id));
        mvc.perform(get("/api/publicaciones/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.texto").value("Con el grupo del jueves en la plaza."))
                .andExpect(jsonPath("$.data.lugar.slug").value("isla-taquile"))
                .andExpect(jsonPath("$.data.anfitrion.id").value(anfitrion.id().toString()))
                .andExpect(jsonPath("$.data.fotos.length()").value(2));
    }

    @Test
    void lasPublicacionesDeTodosLosAnfitrionesSalenEnElInicioDeLaMasNuevaALaMasAntigua() throws Exception {
        Sesion otro = Escenarios.anfitrion(mvc, admin);
        String primera = publicar(anfitrion, "Primera");
        String segunda = publicar(otro, "Segunda");

        mvc.perform(get("/api/publicaciones/recientes").param("tamano", "30"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].id").value(segunda))
                .andExpect(jsonPath("$.data.content[1].id").value(primera));

        // Las portadas de la búsqueda de anfitriones: la más nueva primero, una foto por publicación.
        String tercera = publicar(anfitrion, "Tercera");
        mvc.perform(get("/api/publicaciones/portadas").param("anfitriones", anfitrion.id().toString(), otro.id().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data['" + anfitrion.id() + "'][0].publicacionId").value(tercera))
                .andExpect(jsonPath("$.data['" + anfitrion.id() + "'][1].publicacionId").value(primera))
                .andExpect(jsonPath("$.data['" + otro.id() + "'].length()").value(1));
    }

    @Test
    void validaLasFotosElTextoYElLugar() throws Exception {
        mvc.perform(conFotos(0).param("texto", "Sin fotos").with(anfitrion.auth())).andExpect(status().isBadRequest());
        mvc.perform(conFotos(11).with(anfitrion.auth())).andExpect(status().isBadRequest());
        mvc.perform(conFotos(1).param("texto", "a".repeat(2201)).with(anfitrion.auth())).andExpect(status().isBadRequest());
        mvc.perform(conFotos(1).param("lugarId", UUID.randomUUID().toString()).with(anfitrion.auth())).andExpect(status().isBadRequest());
        mvc.perform(multipart("/api/publicaciones")
                        .file(new MockMultipartFile("fotos", "nota.txt", "image/jpeg", "no soy una foto".getBytes()))
                        .with(anfitrion.auth()))
                .andExpect(status().isBadRequest());

        assertThat(jdbc.queryForObject("select count(*) from publicacion where anfitrion_id = ?", Long.class, anfitrion.id())).isZero();
    }

    @Test
    void soloLosAnfitrionesPuedenPublicar() throws Exception {
        Sesion viajero = ClienteDePrueba.registrar(mvc, "Viajera");
        mvc.perform(conFotos(1)).andExpect(status().isUnauthorized());
        mvc.perform(conFotos(1).with(viajero.auth())).andExpect(status().isForbidden());
    }

    @Test
    void soloSuAutorEditaOEliminaUnaPublicacion() throws Exception {
        Sesion otro = Escenarios.anfitrion(mvc, admin);
        String id = publicar(anfitrion, "Original");

        mvc.perform(json(put("/api/publicaciones/" + id), "{\"texto\":\"Ajeno\"}").with(otro.auth())).andExpect(status().isNotFound());
        mvc.perform(delete("/api/publicaciones/" + id).with(otro.auth())).andExpect(status().isNotFound());

        mvc.perform(json(put("/api/publicaciones/" + id), "{\"texto\":\"  Editado  \"}").with(anfitrion.auth()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.texto").value("Editado"))
                // Sin lugar en el cuerpo, la publicación queda sin lugar: se edita el texto y el lugar juntos.
                .andExpect(jsonPath("$.data.lugar").doesNotExist());

        mvc.perform(delete("/api/publicaciones/" + id).with(anfitrion.auth())).andExpect(status().isOk());
        mvc.perform(get("/api/publicaciones/" + id)).andExpect(status().isNotFound());
        assertThat(jdbc.queryForObject("select count(*) from publicacion_foto where publicacion_id = ?::uuid", Long.class, id)).isZero();
    }

    @Test
    void unaPublicacionOcultadaPorModeracionDesapareceParaTodos() throws Exception {
        Sesion viajero = ClienteDePrueba.registrar(mvc, "Viajero");
        String id = publicar(anfitrion, "Algo que no va");

        mvc.perform(json(post("/api/reportes"), "{\"tipo\":\"PUBLICACION\",\"objetivoId\":\"%s\",\"motivo\":\"INAPROPIADO\"}".formatted(id))
                .with(viajero.auth())).andExpect(status().isCreated());
        String reporte = jdbc.queryForObject("select id::text from reporte where tipo = 'PUBLICACION' and objetivo_id = ?::uuid and estado = 'PENDIENTE'", String.class, id);
        mvc.perform(json(post("/api/admin/reportes/" + reporte + "/resolver"), "{\"accion\":\"OCULTAR_CONTENIDO\"}").with(admin.auth()))
                .andExpect(status().isOk());

        mvc.perform(get("/api/publicaciones/" + id)).andExpect(status().isNotFound());
        mvc.perform(get("/api/publicaciones/" + id).with(anfitrion.auth())).andExpect(status().isNotFound());
        mvc.perform(get("/api/publicaciones").param("anfitrion", anfitrion.id().toString()))
                .andExpect(jsonPath("$.data.content[*].id", not(hasItem(id))));
    }
}
