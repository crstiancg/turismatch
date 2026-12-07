package pe.turismomach;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Condition;
import org.springframework.context.annotation.ConditionContext;
import org.springframework.context.annotation.Conditional;
import org.springframework.core.type.AnnotatedTypeMetadata;
import org.springframework.test.context.DynamicPropertyRegistrar;
import org.testcontainers.DockerClientFactory;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

/**
 * Base de datos real para los tests, nunca la de desarrollo:
 * <ul>
 *   <li><b>Con Docker</b> (CI): un PostGIS desechable con la imagen del pom ({@code postgis.image}).</li>
 *   <li><b>Sin Docker</b> (desarrollo local, ver ADR-0004): la base local {@code turismomach_test}
 *       en el mismo PostgreSQL. Persiste entre corridas, así que cada test crea datos únicos.</li>
 * </ul>
 */
@TestConfiguration(proxyBeanMethods = false)
public class TestcontainersConfiguration {

    static final String BASE_LOCAL = "jdbc:postgresql://localhost:5432/turismomach_test";

    @Bean
    @ServiceConnection
    @Conditional(ConDocker.class)
    PostgreSQLContainer postgres() {
        String imagen = System.getProperty("postgis.image", "postgis/postgis:17-3.5");
        return new PostgreSQLContainer(DockerImageName.parse(imagen).asCompatibleSubstituteFor("postgres"));
    }

    @Bean
    @Conditional(SinDocker.class)
    DynamicPropertyRegistrar baseLocalDeTests() {
        return registro -> registro.add("spring.datasource.url",
                () -> System.getProperty("tests.base-local", BASE_LOCAL));
    }

    static boolean hayDocker() {
        try {
            return DockerClientFactory.instance().isDockerAvailable();
        } catch (RuntimeException e) {
            return false;
        }
    }

    static class ConDocker implements Condition {
        @Override
        public boolean matches(ConditionContext context, AnnotatedTypeMetadata metadata) {
            return hayDocker();
        }
    }

    static class SinDocker implements Condition {
        @Override
        public boolean matches(ConditionContext context, AnnotatedTypeMetadata metadata) {
            return !hayDocker();
        }
    }
}
