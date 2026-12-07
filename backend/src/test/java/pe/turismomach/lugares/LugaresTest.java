package pe.turismomach.lugares;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import pe.turismomach.TestcontainersConfiguration;
import pe.turismomach.compartido.seguridad.Roles;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.soporte.ClienteDePrueba;
import pe.turismomach.soporte.ClienteDePrueba.Sesion;

import java.util.UUID;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static pe.turismomach.soporte.ClienteDePrueba.json;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class LugaresTest {

    static final String CIUDAD_PUNO = "8f1d0c1e-0000-4000-8000-000000000101";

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
    void elCatalogoDePunoSeVeSinCuenta() throws Exception {
        mvc.perform(get("/api/lugares/isla-taquile"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.region").value("Puno"))
                .andExpect(jsonPath("$.data.zonaHoraria").value("America/Lima"));
        mvc.perform(get("/api/regiones")).andExpect(status().isOk());
        mvc.perform(get("/api/lugares/mapa")).andExpect(status().isOk());
    }

    @Test
    void laBusquedaToleraTildesYErroresDeTipeo() throws Exception {
        mvc.perform(get("/api/lugares").param("texto", "amantani"))
                .andExpect(jsonPath("$.data.content[*].slug", hasItem("isla-amantani")));
        mvc.perform(get("/api/lugares").param("texto", "sillustany"))
                .andExpect(jsonPath("$.data.content[*].slug", hasItem("chullpas-de-sillustani")));
    }

    @Test
    void laBusquedaPorCercaniaOrdenaPorDistancia() throws Exception {
        // Desde la Plaza de Armas de Puno: la catedral está ahí mismo y Juli (80 km) queda fuera de 10 km.
        mvc.perform(get("/api/lugares").param("lat", "-15.8402").param("lng", "-70.0199").param("radioKm", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].slug").value("catedral-de-puno"))
                .andExpect(jsonPath("$.data.content[*].slug", not(hasItem("juli-la-pequena-roma-de-america"))));
        mvc.perform(get("/api/lugares").param("lat", "-15.8")).andExpect(status().isBadRequest());
    }

    @Test
    void soloElAdminGestionaYUnBorradorNoEsPublico() throws Exception {
        Sesion viajero = ClienteDePrueba.registrar(mvc, "Viajero");
        Sesion admin = ClienteDePrueba.registrar(mvc, "Curador");
        identidad.asignarRol(admin.id(), Roles.ADMIN, admin.id());
        String nombre = "Mirador de prueba " + UUID.randomUUID().toString().substring(0, 6);
        String cuerpo = """
                {"ciudadId":"%s","nombre":"%s","resumen":"Vista al lago","descripcion":"Un mirador.",
                 "categoria":"MIRADOR","latitud":-15.85,"longitud":-70.02,"altitudM":3900}""".formatted(CIUDAD_PUNO, nombre);

        mvc.perform(json(post("/api/admin/lugares"), cuerpo).with(viajero.auth())).andExpect(status().isForbidden());
        mvc.perform(json(post("/api/admin/lugares"), cuerpo)).andExpect(status().isUnauthorized());

        String creado = mvc.perform(json(post("/api/admin/lugares"), cuerpo).with(admin.auth()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.estado").value("BORRADOR"))
                .andReturn().getResponse().getContentAsString();
        String id = JsonPath.read(creado, "$.data.id");
        String slug = JsonPath.read(creado, "$.data.slug");

        mvc.perform(get("/api/lugares/" + slug)).andExpect(status().isNotFound());

        byte[] jpeg = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 1, 2, 3, 4};
        mvc.perform(multipart("/api/admin/lugares/" + id + "/fotos").file(new MockMultipartFile("foto", "a.jpg", "image/jpeg", jpeg))
                        .with(admin.auth()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.fotos.length()").value(1));
        mvc.perform(multipart("/api/admin/lugares/" + id + "/fotos").file(new MockMultipartFile("foto", "a.jpg", "image/jpeg", "no soy imagen".getBytes()))
                        .with(admin.auth()))
                .andExpect(status().isBadRequest());

        mvc.perform(post("/api/admin/lugares/" + id + "/publicar").with(admin.auth())).andExpect(status().isOk());
        mvc.perform(get("/api/lugares/" + slug))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.fotos[0].url").exists());

        mvc.perform(delete("/api/admin/lugares/" + id).with(admin.auth())).andExpect(status().isConflict());
        mvc.perform(post("/api/admin/lugares/" + id + "/despublicar").with(admin.auth())).andExpect(status().isOk());
        mvc.perform(delete("/api/admin/lugares/" + id).with(admin.auth())).andExpect(status().isOk());
    }
}
