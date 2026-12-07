package pe.turismomach.compartido.almacenamiento;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;

import java.io.InputStream;

/** Archivos en S3 / R2 / MinIO. Es el almacenamiento de producción. */
@Component
@ConditionalOnProperty(name = "app.almacenamiento.tipo", havingValue = "s3")
@RequiredArgsConstructor
@Slf4j
class S3AlmacenamientoArchivos implements AlmacenamientoArchivos {

    private final S3Client s3;
    private final AlmacenamientoProperties props;

    @Override
    public String guardarPublico(String carpeta, String extension, String contentType, InputStream contenido, long tamano) {
        return guardar(props.bucketPublico(), carpeta, extension, contentType, contenido, tamano);
    }

    @Override
    public String urlPublica(String clave) {
        return ClavesDeArchivo.url(props.urlPublica(), clave);
    }

    @Override
    public void eliminarPublico(String clave) {
        s3.deleteObject(b -> b.bucket(props.bucketPublico()).key(ClavesDeArchivo.validar(clave)));
    }

    @Override
    public String guardarPrivado(String carpeta, String extension, String contentType, InputStream contenido, long tamano) {
        return guardar(props.bucketPrivado(), carpeta, extension, contentType, contenido, tamano);
    }

    @Override
    public ArchivoPrivado leerPrivado(String clave) {
        ResponseInputStream<GetObjectResponse> in =
                s3.getObject(b -> b.bucket(props.bucketPrivado()).key(ClavesDeArchivo.validar(clave)));
        return new ArchivoPrivado(in, in.response().contentType(), in.response().contentLength());
    }

    @Override
    public void eliminarPrivado(String clave) {
        s3.deleteObject(b -> b.bucket(props.bucketPrivado()).key(ClavesDeArchivo.validar(clave)));
    }

    @Override
    public boolean disponible() {
        try {
            s3.headBucket(b -> b.bucket(props.bucketPublico()));
            return true;
        } catch (RuntimeException e) {
            log.debug("Almacenamiento S3 no disponible: {}", e.getMessage());
            return false;
        }
    }

    @Override
    public String descripcion() {
        return "S3 · bucket " + props.bucketPublico();
    }

    private String guardar(String bucket, String carpeta, String extension, String contentType, InputStream contenido, long tamano) {
        String clave = ClavesDeArchivo.nueva(carpeta, extension);
        s3.putObject(b -> b.bucket(bucket).key(clave).contentType(contentType), RequestBody.fromInputStream(contenido, tamano));
        return clave;
    }
}
