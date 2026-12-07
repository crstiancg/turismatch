package pe.turismomach.compartido.almacenamiento;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3Configuration;

import java.net.URI;
import java.time.Duration;

/** Cliente S3: solo se crea cuando {@code app.almacenamiento.tipo = s3}. */
@Configuration(proxyBeanMethods = false)
@ConditionalOnProperty(name = "app.almacenamiento.tipo", havingValue = "s3")
class AlmacenamientoConfig {

    @Bean(destroyMethod = "close")
    S3Client s3Client(AlmacenamientoProperties props) {
        var builder = S3Client.builder()
                .region(Region.of(props.region()))
                .credentialsProvider(StaticCredentialsProvider.create(
                        AwsBasicCredentials.create(props.accessKey(), props.secretKey())))
                // MinIO exige rutas tipo http://host/bucket/clave en lugar de subdominios.
                .serviceConfiguration(S3Configuration.builder().pathStyleAccessEnabled(props.pathStyle()).build())
                .overrideConfiguration(c -> c.apiCallTimeout(Duration.ofSeconds(20)));
        // Sin endpoint = AWS S3 real. Con endpoint = R2, MinIO u otro compatible.
        if (props.endpoint() != null && !props.endpoint().isBlank()) {
            builder.endpointOverride(URI.create(props.endpoint()));
        }
        return builder.build();
    }
}
