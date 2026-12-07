package pe.turismomach.chat;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.messaging.converter.JacksonJsonMessageConverter;
import org.springframework.messaging.simp.stomp.StompFrameHandler;
import org.springframework.messaging.simp.stomp.StompHeaders;
import org.springframework.messaging.simp.stomp.StompSession;
import org.springframework.messaging.simp.stomp.StompSessionHandlerAdapter;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.socket.WebSocketHttpHeaders;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.messaging.WebSocketStompClient;
import pe.turismomach.TestcontainersConfiguration;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.soporte.ClienteDePrueba;
import pe.turismomach.soporte.ClienteDePrueba.Sesion;
import pe.turismomach.soporte.Escenarios;

import java.lang.reflect.Type;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static pe.turismomach.soporte.ClienteDePrueba.json;

/** Con servidor real: el mensaje enviado por REST llega en vivo por WebSocket (STOMP). */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import(TestcontainersConfiguration.class)
class ChatTest {

    @LocalServerPort
    int puerto;

    @Autowired
    WebApplicationContext context;

    @Autowired
    IdentidadApi identidad;

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    StompSession conectar(String token) throws Exception {
        WebSocketStompClient cliente = new WebSocketStompClient(new StandardWebSocketClient());
        cliente.setMessageConverter(new JacksonJsonMessageConverter());
        StompHeaders connect = new StompHeaders();
        if (token != null) connect.add("Authorization", "Bearer " + token);
        return cliente.connectAsync("ws://localhost:" + puerto + "/ws", new WebSocketHttpHeaders(), connect,
                new StompSessionHandlerAdapter() {}).get(5, TimeUnit.SECONDS);
    }

    @Test
    void alAceptarSeAbreElChatYLosMensajesLleganEnVivo() throws Exception {
        Sesion admin = Escenarios.admin(mvc, identidad);
        Sesion anfitrion = Escenarios.anfitrion(mvc, admin);
        Sesion ana = ClienteDePrueba.registrar(mvc, "Ana");
        Sesion intrusa = ClienteDePrueba.registrar(mvc, "Intrusa");
        UUID oferta = Escenarios.ofertaPublicada(mvc, anfitrion, 2, Duration.ofDays(2));
        String solicitud = mvc.perform(json(post("/api/solicitudes"), "{\"ofertaId\":\"%s\",\"personas\":1}".formatted(oferta))
                .with(ana.auth())).andReturn().getResponse().getContentAsString();
        mvc.perform(post("/api/solicitudes/" + JsonPath.read(solicitud, "$.data.id") + "/aceptar").with(anfitrion.auth()))
                .andExpect(status().isOk());

        // La conversación se crea en un listener asíncrono.
        String[] conversacion = new String[1];
        await().atMost(Duration.ofSeconds(5)).untilAsserted(() -> {
            String bandeja = mvc.perform(get("/api/conversaciones").with(ana.auth())).andReturn().getResponse().getContentAsString();
            List<String> ids = JsonPath.read(bandeja, "$.data.content[*].id");
            assertThat(ids).hasSize(1);
            conversacion[0] = ids.getFirst();
        });
        String id = conversacion[0];

        // Ana escucha su cola personal.
        BlockingQueue<Map<?, ?>> recibidos = new LinkedBlockingQueue<>();
        StompSession sesionAna = conectar(ana.token());
        sesionAna.subscribe("/user/queue/mensajes", new StompFrameHandler() {
            @Override
            public Type getPayloadType(StompHeaders headers) {
                return Map.class;
            }

            @Override
            public void handleFrame(StompHeaders headers, Object payload) {
                recibidos.add((Map<?, ?>) payload);
            }
        });
        Thread.sleep(300); // que la suscripción quede registrada en el broker

        mvc.perform(json(post("/api/conversaciones/" + id + "/mensajes"), "{\"texto\":\"Nos vemos a las 7 en el puerto.\"}")
                        .with(anfitrion.auth()))
                .andExpect(status().isCreated());
        Map<?, ?> llegado = recibidos.poll(5, TimeUnit.SECONDS);
        assertThat(llegado).isNotNull();
        assertThat(llegado.get("texto")).isEqualTo("Nos vemos a las 7 en el puerto.");

        mvc.perform(get("/api/conversaciones/no-leidos").with(ana.auth())).andExpect(jsonPath("$.data.noLeidos").value(1));
        await().atMost(Duration.ofSeconds(5)).untilAsserted(() ->
                mvc.perform(get("/api/notificaciones").with(ana.auth()))
                        .andExpect(jsonPath("$.data.content[*].tipo", hasItem("MENSAJE_NUEVO"))));
        mvc.perform(post("/api/conversaciones/" + id + "/leer").with(ana.auth())).andExpect(status().isOk());
        mvc.perform(get("/api/conversaciones/no-leidos").with(ana.auth())).andExpect(jsonPath("$.data.noLeidos").value(0));

        // Nadie ajeno lee ni escribe en la conversación.
        mvc.perform(get("/api/conversaciones/" + id + "/mensajes").with(intrusa.auth())).andExpect(status().isNotFound());
        mvc.perform(json(post("/api/conversaciones/" + id + "/mensajes"), "{\"texto\":\"hola\"}").with(intrusa.auth()))
                .andExpect(status().isNotFound());
        sesionAna.disconnect();
    }

    @Test
    void elWebSocketExigeTokenValido() throws Exception {
        for (String token : new String[]{"token-falso", null}) {
            try {
                StompSession s = conectar(token);
                // Si el CONNECT se aceptara, la sesión seguiría abierta y este await fallaría el test.
                await().atMost(Duration.ofSeconds(3)).until(() -> !s.isConnected());
            } catch (ExecutionException | java.util.concurrent.TimeoutException rechazado) {
                // Correcto: el servidor respondió ERROR al CONNECT.
            }
        }
    }
}
