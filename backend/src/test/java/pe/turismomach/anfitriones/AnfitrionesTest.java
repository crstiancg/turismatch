package pe.turismomach.anfitriones;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import pe.turismomach.TestcontainersConfiguration;
import pe.turismomach.compartido.seguridad.Roles;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.soporte.ClienteDePrueba;
import pe.turismomach.soporte.ClienteDePrueba.Sesion;

import java.time.Duration;
import java.util.List;

import static org.awaitility.Awaitility.await;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static pe.turismomach.soporte.ClienteDePrueba.json;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class AnfitrionesTest {

    static final byte[] JPEG = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 9, 9, 9, 9};
    static final String TAQUILE = "8f1d0c1e-0000-4000-8000-000000001002";

    @Autowired
    WebApplicationContext context;

    @Autowired
    IdentidadApi identidad;

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    static MockMultipartHttpServletRequestBuilder solicitud() {
        return (MockMultipartHttpServletRequestBuilder) multipart("/api/anfitriones/solicitud")
                .file(new MockMultipartFile("dni", "dni.jpg", "image/jpeg", JPEG))
                .file(new MockMultipartFile("selfie", "selfie.jpg", "image/jpeg", JPEG))
                .param("motivo", "Soy guía en Taquile desde hace diez años y conozco a todas las familias tejedoras.")
                .param("presentacion", "Hola, soy de Taquile. Te muestro la isla, sus tejidos y sus mejores miradores.")
                .param("idiomas", "es", "qu", "en");
    }

    @Test
    void deViajeroAAnfitrionVerificado() throws Exception {
        Sesion viajero = ClienteDePrueba.registrar(mvc, "Tejedor");
        Sesion admin = ClienteDePrueba.registrar(mvc, "Verificador");
        identidad.asignarRol(admin.id(), Roles.ADMIN, admin.id());

        mvc.perform(solicitud().with(viajero.auth())).andExpect(status().isCreated());
        mvc.perform(solicitud().with(viajero.auth())).andExpect(status().isConflict());
        mvc.perform(get("/api/anfitriones/solicitud/mia").with(viajero.auth()))
                .andExpect(jsonPath("$.data.estado").value("PENDIENTE"));

        // Los documentos solo los ve el admin, sin caché.
        String cola = mvc.perform(get("/api/admin/verificaciones").param("tamano", "50").with(admin.auth()))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        List<String> ids = JsonPath.read(cola, "$.data.content[?(@.persona.id == '" + viajero.id() + "')].id");
        String id = ids.getFirst();
        mvc.perform(get("/api/admin/verificaciones/" + id + "/dni").with(viajero.auth())).andExpect(status().isForbidden());
        mvc.perform(get("/api/admin/verificaciones/" + id + "/dni").with(admin.auth()))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(content().bytes(JPEG));

        mvc.perform(post("/api/admin/verificaciones/" + id + "/aprobar").with(admin.auth())).andExpect(status().isOk());
        mvc.perform(post("/api/admin/verificaciones/" + id + "/aprobar").with(admin.auth())).andExpect(status().isConflict());

        // El mismo token ya trae el rol nuevo: los permisos se leen en cada petición.
        mvc.perform(get("/api/yo").with(viajero.auth())).andExpect(jsonPath("$.data.roles", hasItem("ANFITRION")));
        mvc.perform(json(put("/api/anfitriones/yo"), """
                        {"presentacion":"Hola, soy de Taquile. Te muestro la isla, sus tejidos y sus miradores.",
                         "idiomas":["es","qu"],"especialidades":["Textiles","Caminatas"],"lugarIds":["%s"]}""".formatted(TAQUILE))
                        .with(viajero.auth()))
                .andExpect(status().isOk());

        mvc.perform(get("/api/anfitriones/" + viajero.id()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.lugares[0].slug").value("isla-taquile"))
                .andExpect(jsonPath("$.data.especialidades", hasItem("Textiles")));
        mvc.perform(get("/api/anfitriones").param("lugar", "isla-taquile").param("tamano", "50"))
                .andExpect(jsonPath("$.data.content[*].id", hasItem(viajero.id().toString())));

        // Suspendido: deja de aparecer (el listener corre después del commit, de forma asíncrona).
        identidad.suspender(viajero.id(), "Prueba", admin.id());
        await().atMost(Duration.ofSeconds(5)).untilAsserted(() ->
                mvc.perform(get("/api/anfitriones/" + viajero.id())).andExpect(status().isNotFound()));
    }

    @Test
    void unRechazoExplicaQueCorregirYPermiteVolverAIntentar() throws Exception {
        Sesion viajero = ClienteDePrueba.registrar(mvc, "Rechazado");
        Sesion admin = ClienteDePrueba.registrar(mvc, "Revisor");
        identidad.asignarRol(admin.id(), Roles.ADMIN, admin.id());

        String creada = mvc.perform(solicitud().with(viajero.auth())).andReturn().getResponse().getContentAsString();
        String id = JsonPath.read(creada, "$.data.id");
        mvc.perform(json(post("/api/admin/verificaciones/" + id + "/rechazar"), "{\"observacion\":\"La foto del DNI no se lee.\"}")
                        .with(admin.auth()))
                .andExpect(status().isOk());
        mvc.perform(get("/api/anfitriones/solicitud/mia").with(viajero.auth()))
                .andExpect(jsonPath("$.data.estado").value("RECHAZADA"))
                .andExpect(jsonPath("$.data.observacion").value("La foto del DNI no se lee."));
        mvc.perform(solicitud().with(viajero.auth())).andExpect(status().isCreated());
        mvc.perform(json(put("/api/anfitriones/yo"), """
                        {"presentacion":"Todavía no soy anfitrión, pero quiero editar este perfil igual.",
                         "idiomas":["es"],"especialidades":[],"lugarIds":[]}""").with(viajero.auth()))
                .andExpect(status().isForbidden());
        mvc.perform(put("/api/anfitriones/yo").with(viajero.auth())).andExpect(status().isBadRequest());
    }

    @Test
    void sinSesionNoSePuedeSolicitarNiVerMiPerfil() throws Exception {
        mvc.perform(solicitud()).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/anfitriones/yo")).andExpect(status().isUnauthorized());
    }
}
