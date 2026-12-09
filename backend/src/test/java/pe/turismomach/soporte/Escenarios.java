package pe.turismomach.soporte;

import com.jayway.jsonpath.JsonPath;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import pe.turismomach.compartido.seguridad.Roles;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.soporte.ClienteDePrueba.Sesion;

import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static pe.turismomach.soporte.ClienteDePrueba.json;

/** Escenarios armados por la API real, para los tests de los módulos que dependen de otros. */
public final class Escenarios {

    public static final String TAQUILE = "8f1d0c1e-0000-4000-8000-000000001002";
    private static final byte[] JPEG = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 7, 7, 7, 7};

    private Escenarios() {}

    public static Sesion admin(MockMvc mvc, IdentidadApi identidad) throws Exception {
        Sesion admin = ClienteDePrueba.registrar(mvc, "Admin");
        identidad.asignarRol(admin.id(), Roles.ADMIN, admin.id());
        return admin;
    }

    /** Un DNI de 8 dígitos distinto en cada llamada: el mismo documento no puede verificar dos cuentas. */
    public static String dniAlAzar() {
        return String.format("%08d", java.util.concurrent.ThreadLocalRandom.current().nextInt(100_000_000));
    }

    /** Un viajero que pasa por la verificación completa y queda como anfitrión activo. */
    public static Sesion anfitrion(MockMvc mvc, Sesion admin) throws Exception {
        Sesion s = ClienteDePrueba.registrar(mvc, "Anfitrion");
        String creada = mvc.perform(multipart("/api/anfitriones/solicitud")
                        .file(new MockMultipartFile("dni", "dni.jpg", "image/jpeg", JPEG))
                        .file(new MockMultipartFile("selfie", "selfie.jpg", "image/jpeg", JPEG))
                        .param("motivo", "Guía local con años de experiencia en el lago y sus islas.")
                        .param("presentacion", "Te acompaño a conocer el Titicaca como lo vivimos los de aquí.")
                        .param("idiomas", "es")
                        .param("nombres", "Juana")
                        .param("apellidos", "Quispe Mamani")
                        .param("tipoDocumento", "DNI")
                        .param("numeroDocumento", dniAlAzar())
                        .param("fechaNacimiento", "1990-05-12")
                        .param("celular", "+51 987 654 321")
                        .param("region", "puno")
                        .param("ciudad", "Puno")
                        .param("categorias", "cultura", "comunidades")
                        .with(s.auth()))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String id = JsonPath.read(creada, "$.data.id");
        mvc.perform(post("/api/admin/verificaciones/" + id + "/aprobar").with(admin.auth())).andExpect(status().isOk());
        return s;
    }

    /** Crea y publica una oferta en Taquile que empieza en {@code dentroDe}. Devuelve su id. */
    public static UUID ofertaPublicada(MockMvc mvc, Sesion anfitrion, int cupos, Duration dentroDe) throws Exception {
        return ofertaPublicada(mvc, anfitrion, cupos, Instant.now().plus(dentroDe).truncatedTo(ChronoUnit.MINUTES));
    }

    public static UUID ofertaPublicada(MockMvc mvc, Sesion anfitrion, int cupos, Instant inicio) throws Exception {
        return ofertaPublicada(mvc, anfitrion, cupos, inicio, "cultura", "comunidades");
    }

    /** Igual, con las categorías dadas (códigos sembrados en V16). */
    public static UUID ofertaPublicada(MockMvc mvc, Sesion anfitrion, int cupos, Instant inicio, String... categorias)
            throws Exception {
        String lista = String.join(",", java.util.Arrays.stream(categorias).map(c -> "\"" + c + "\"").toList());
        String creada = mvc.perform(json(post("/api/ofertas"), """
                        {"lugarId":"%s","titulo":"Tejidos de Taquile","descripcion":"Recorrido por la isla y visita a una familia tejedora.",
                         "inicio":"%s","duracionMin":240,"cuposTotales":%d,"precioPen":80,"puntoEncuentro":"Puerto de Puno",
                         "idiomas":["es","en"],"categorias":[%s]}""".formatted(TAQUILE, inicio, cupos, lista)).with(anfitrion.auth()))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String id = JsonPath.read(creada, "$.data.id");
        mvc.perform(post("/api/ofertas/" + id + "/publicar").with(anfitrion.auth())).andExpect(status().isOk());
        return UUID.fromString(id);
    }
}
