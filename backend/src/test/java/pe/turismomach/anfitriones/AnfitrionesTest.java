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
import pe.turismomach.soporte.Escenarios;

import java.time.Duration;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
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
                .param("idiomas", "es", "qu", "en")
                .param("nombres", "Juana")
                .param("apellidos", "Quispe Mamani")
                .param("tipoDocumento", "DNI")
                .param("numeroDocumento", Escenarios.dniAlAzar())
                .param("fechaNacimiento", "1990-05-12")
                .param("celular", "+51 987 654 321")
                .param("region", "puno")
                .param("ciudad", "Puno")
                .param("categorias", "cultura", "comunidades");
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
                         "idiomas":["es","qu"],"categorias":["arte","montana"],"lugarIds":["%s"]}""".formatted(TAQUILE))
                        .with(viajero.auth()))
                .andExpect(status().isOk());

        mvc.perform(get("/api/anfitriones/" + viajero.id()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.lugares[0].slug").value("isla-taquile"))
                .andExpect(jsonPath("$.data.categorias", hasItem("arte")));
        mvc.perform(get("/api/anfitriones").param("lugar", "isla-taquile").param("tamano", "50"))
                .andExpect(jsonPath("$.data.content[*].id", hasItem(viajero.id().toString())));

        // Suspendido: deja de aparecer (el listener corre después del commit, de forma asíncrona).
        identidad.suspender(viajero.id(), "Prueba", admin.id());
        await().atMost(Duration.ofSeconds(5)).untilAsserted(() ->
                mvc.perform(get("/api/anfitriones/" + viajero.id())).andExpect(status().isNotFound()));
    }

    @Test
    void losDatosPersonalesSeRevisanYElMismoDocumentoNoVerificaDosCuentas() throws Exception {
        Sesion admin = ClienteDePrueba.registrar(mvc, "Admin datos");
        identidad.asignarRol(admin.id(), Roles.ADMIN, admin.id());
        Sesion juana = ClienteDePrueba.registrar(mvc, "Juana");
        Sesion otra = ClienteDePrueba.registrar(mvc, "Otra");
        String dni = Escenarios.dniAlAzar();

        mvc.perform(solicitud().param("numeroDocumento", "123").with(juana.auth())).andExpect(status().isBadRequest());
        mvc.perform(solicitud().param("fechaNacimiento", java.time.LocalDate.now().minusYears(16).toString()).with(juana.auth()))
                .andExpect(status().isBadRequest());
        mvc.perform(solicitud().param("region", "narnia").with(juana.auth())).andExpect(status().isBadRequest());
        mvc.perform(solicitud().param("categorias", "inventada").with(juana.auth())).andExpect(status().isBadRequest());

        String creada = mvc.perform(conDocumento(dni).with(juana.auth()))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        String id = JsonPath.read(creada, "$.data.id");

        String cola = mvc.perform(get("/api/admin/verificaciones").param("tamano", "50").with(admin.auth()))
                .andReturn().getResponse().getContentAsString();
        assertThat(JsonPath.<List<String>>read(cola, "$.data.content[?(@.id == '" + id + "')].datos.numeroDocumento")).containsExactly(dni);
        assertThat(JsonPath.<List<String>>read(cola, "$.data.content[?(@.id == '" + id + "')].datos.celular")).containsExactly("+51987654321");
        assertThat(JsonPath.<List<Integer>>read(cola, "$.data.content[?(@.id == '" + id + "')].datos.edad")).isNotEmpty();

        mvc.perform(post("/api/admin/verificaciones/" + id + "/aprobar").with(admin.auth())).andExpect(status().isOk());
        // Al aprobar, sus categorías pasan al perfil público.
        mvc.perform(get("/api/anfitriones/" + juana.id())).andExpect(jsonPath("$.data.categorias", hasItem("comunidades")));
        // Otra cuenta no puede verificarse con el mismo documento.
        mvc.perform(conDocumento(dni).with(otra.auth())).andExpect(status().isConflict());
    }

    /** La solicitud de siempre, pero con un DNI fijo (los parámetros repetidos se agregan; aquí va uno solo). */
    static MockMultipartHttpServletRequestBuilder conDocumento(String dni) {
        return (MockMultipartHttpServletRequestBuilder) multipart("/api/anfitriones/solicitud")
                .file(new MockMultipartFile("dni", "dni.jpg", "image/jpeg", JPEG))
                .file(new MockMultipartFile("selfie", "selfie.jpg", "image/jpeg", JPEG))
                .param("motivo", "Soy guía en Taquile desde hace diez años y conozco a todas las familias tejedoras.")
                .param("presentacion", "Hola, soy de Taquile. Te muestro la isla, sus tejidos y sus mejores miradores.")
                .param("idiomas", "es")
                .param("nombres", "Juana")
                .param("apellidos", "Quispe Mamani")
                .param("tipoDocumento", "DNI")
                .param("numeroDocumento", dni)
                .param("fechaNacimiento", "1990-05-12")
                .param("celular", "+51 987 654 321")
                .param("region", "puno")
                .param("ciudad", "Puno")
                .param("categorias", "cultura", "comunidades");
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
                         "idiomas":["es"],"categorias":[],"lugarIds":[]}""").with(viajero.auth()))
                .andExpect(status().isForbidden());
        mvc.perform(put("/api/anfitriones/yo").with(viajero.auth())).andExpect(status().isBadRequest());
    }

    @Test
    void sinSesionNoSePuedeSolicitarNiVerMiPerfil() throws Exception {
        mvc.perform(solicitud()).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/anfitriones/yo")).andExpect(status().isUnauthorized());
    }

    @Test
    void seguirAUnAnfitrionLoSubeEnElInicioYSuma1Seguidor() throws Exception {
        Sesion admin = Escenarios.admin(mvc, identidad);
        Sesion anfitrion = Escenarios.anfitrion(mvc, admin);
        Sesion viajera = ClienteDePrueba.registrar(mvc, "Seguidora");
        String seguir = "/api/anfitriones/" + anfitrion.id() + "/seguir";

        mvc.perform(post(seguir)).andExpect(status().isUnauthorized());
        mvc.perform(post(seguir).with(anfitrion.auth())).andExpect(status().isBadRequest());
        mvc.perform(post("/api/anfitriones/" + viajera.id() + "/seguir").with(anfitrion.auth())).andExpect(status().isNotFound());
        mvc.perform(get("/api/ofertas/siguiendo").with(viajera.auth()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.content").isEmpty());

        // Seguir dos veces no suma dos.
        mvc.perform(post(seguir).with(viajera.auth())).andExpect(status().isOk());
        mvc.perform(post(seguir).with(viajera.auth()))
                .andExpect(jsonPath("$.data.sigues").value(true))
                .andExpect(jsonPath("$.data.seguidores").value(1));
        mvc.perform(get("/api/anfitriones/" + anfitrion.id()).with(viajera.auth()))
                .andExpect(jsonPath("$.data.sigues").value(true))
                .andExpect(jsonPath("$.data.seguidores").value(1));
        mvc.perform(get("/api/anfitriones/" + anfitrion.id())).andExpect(jsonPath("$.data.sigues").value(false));

        // Su salida sale en «Siguiendo» y arriba de todo en «Para ti», aunque sea la más lejana en fecha.
        java.util.UUID salida = Escenarios.ofertaPublicada(mvc, anfitrion, 4, Duration.ofDays(300));
        mvc.perform(get("/api/ofertas/siguiendo").with(viajera.auth()))
                .andExpect(jsonPath("$.data.content[*].id", hasItem(salida.toString())));
        mvc.perform(get("/api/ofertas/para-ti").param("tamano", "1").with(viajera.auth()))
                .andExpect(jsonPath("$.data.content[0].anfitrion.id").value(anfitrion.id().toString()));

        mvc.perform(delete(seguir).with(viajera.auth()))
                .andExpect(jsonPath("$.data.sigues").value(false))
                .andExpect(jsonPath("$.data.seguidores").value(0));
        mvc.perform(get("/api/ofertas/siguiendo").with(viajera.auth())).andExpect(jsonPath("$.data.content").isEmpty());
        mvc.perform(get("/api/publicaciones/siguiendo")).andExpect(status().isUnauthorized());
    }

    @Test
    void laBusquedaEncuentraPorNombreYPoneArribaALosDeTuRegion() throws Exception {
        Sesion admin = Escenarios.admin(mvc, identidad);
        Sesion deCusco = ClienteDePrueba.registrar(mvc, "Wayra Ccollatupa");
        mvc.perform(solicitud().param("region", "cusco").with(deCusco.auth())).andExpect(status().isCreated());
        String cola = mvc.perform(get("/api/admin/verificaciones").param("tamano", "50").with(admin.auth()))
                .andReturn().getResponse().getContentAsString();
        String id = JsonPath.<List<String>>read(cola, "$.data.content[?(@.persona.id == '" + deCusco.id() + "')].id").getFirst();
        mvc.perform(post("/api/admin/verificaciones/" + id + "/aprobar").with(admin.auth())).andExpect(status().isOk());

        // Sin acentos ni mayúsculas.
        mvc.perform(get("/api/anfitriones").param("q", "wayra ccollatupá"))
                .andExpect(jsonPath("$.data.content[*].id", hasItem(deCusco.id().toString())))
                .andExpect(jsonPath("$.data.content[0].region").value("cusco"));

        Sesion cusquena = ClienteDePrueba.registrar(mvc, "Cusqueña");
        mvc.perform(json(put("/api/yo/gustos"), """
                        {"pais":"PE","region":"cusco","intereses":["cultura"]}""").with(cusquena.auth()))
                .andExpect(status().isOk());
        mvc.perform(get("/api/anfitriones").param("tamano", "1").with(cusquena.auth()))
                .andExpect(jsonPath("$.data.content[0].cercania").value("VIVE_EN_TU_REGION"));
    }
}
