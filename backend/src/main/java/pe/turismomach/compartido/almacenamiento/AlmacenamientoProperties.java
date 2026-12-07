package pe.turismomach.compartido.almacenamiento;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Dónde se guardan los archivos subidos.
 *
 * <ul>
 *   <li>{@code tipo = local}: carpeta del disco ({@code rutaLocal}), servida por el backend en
 *       {@code /archivos/**}. <b>Solo para desarrollo</b>: no sirve con varias instancias ni CDN.</li>
 *   <li>{@code tipo = s3}: cualquier almacenamiento compatible con S3 (AWS S3, Cloudflare R2, MinIO).
 *       Es lo único válido en producción.</li>
 * </ul>
 *
 * @param bucketPublico fotos que cualquiera puede ver (lugares, ofertas, perfiles)
 * @param bucketPrivado documentos sensibles (DNI de anfitriones); solo con URL firmada
 * @param urlPublica    base de las URLs públicas: {@code /archivos} en local, la CDN en producción
 */
@ConfigurationProperties(prefix = "app.almacenamiento")
public record AlmacenamientoProperties(
        String tipo,
        String rutaLocal,
        String urlPublica,
        String endpoint,
        String region,
        String accessKey,
        String secretKey,
        boolean pathStyle,
        String bucketPublico,
        String bucketPrivado
) {}
