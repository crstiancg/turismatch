package pe.turismomach.sistema;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import pe.turismomach.TestcontainersConfiguration;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.hamcrest.Matchers.containsString;

/** De punta a punta: arranca la aplicación entera contra PostGIS real y consulta el estado. */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
class EstadoSistemaTest {

    @Autowired
    WebApplicationContext context;

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    @Test
    void elEstadoEsPublicoYConfirmaPostgis() throws Exception {
        mvc.perform(get("/api/sistema/estado"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.aplicacion").value("turismomach"))
                .andExpect(jsonPath("$.data.baseDatos.disponible").value(true))
                .andExpect(jsonPath("$.data.baseDatos.detalle").value(containsString("PostGIS")));
    }

    @Test
    void loQueNoEsPublicoPideAutenticacion() throws Exception {
        mvc.perform(get("/api/cualquier-cosa"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("No autenticado"));
    }
}
