package pe.turismomach.compartido.almacenamiento;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import pe.turismomach.compartido.exception.AppException;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;

/**
 * Archivos en una carpeta del disco. Los públicos se sirven en {@code /archivos/**}; los privados
 * viven en otra carpeta que no se publica. <b>Solo desarrollo</b>: en producción se usa S3
 * (application-prod.yml fija {@code tipo: s3}).
 */
@Component
@ConditionalOnProperty(name = "app.almacenamiento.tipo", havingValue = "local", matchIfMissing = true)
@Slf4j
class LocalAlmacenamientoArchivos implements AlmacenamientoArchivos, WebMvcConfigurer {

    /** Ruta en la que el backend sirve los archivos públicos (abierta en SecurityConfig). */
    static final String RUTA_HTTP = "/archivos/";

    private final Path raizPublica;
    private final Path raizPrivada;
    private final AlmacenamientoProperties props;

    LocalAlmacenamientoArchivos(AlmacenamientoProperties props) {
        this.props = props;
        this.raizPublica = Path.of(props.rutaLocal(), "publico").toAbsolutePath().normalize();
        this.raizPrivada = Path.of(props.rutaLocal(), "privado").toAbsolutePath().normalize();
        try {
            Files.createDirectories(raizPublica);
            Files.createDirectories(raizPrivada);
        } catch (IOException e) {
            throw new UncheckedIOException("No se pudo crear la carpeta de archivos " + props.rutaLocal(), e);
        }
        log.info("Archivos: guardando en disco local {} (solo desarrollo)", raizPublica.getParent());
    }

    @Override
    public String guardarPublico(String carpeta, String extension, String contentType, InputStream contenido, long tamano) {
        return guardar(raizPublica, carpeta, extension, contenido);
    }

    @Override
    public String urlPublica(String clave) {
        return ClavesDeArchivo.url(props.urlPublica(), clave);
    }

    @Override
    public void eliminarPublico(String clave) {
        eliminar(raizPublica, clave);
    }

    @Override
    public String guardarPrivado(String carpeta, String extension, String contentType, InputStream contenido, long tamano) {
        return guardar(raizPrivada, carpeta, extension, contenido);
    }

    @Override
    public ArchivoPrivado leerPrivado(String clave) {
        Path archivo = raizPrivada.resolve(ClavesDeArchivo.validar(clave)).normalize();
        try {
            String extension = clave.substring(clave.lastIndexOf('.') + 1);
            return new ArchivoPrivado(Files.newInputStream(archivo), ImagenSubida.contentType(extension), Files.size(archivo));
        } catch (NoSuchFileException e) {
            throw AppException.notFound("El archivo ya no existe.");
        } catch (IOException e) {
            throw new UncheckedIOException("No se pudo leer " + clave, e);
        }
    }

    @Override
    public void eliminarPrivado(String clave) {
        eliminar(raizPrivada, clave);
    }

    @Override
    public boolean disponible() {
        return Files.isDirectory(raizPublica) && Files.isWritable(raizPublica);
    }

    @Override
    public String descripcion() {
        return "Disco local · " + props.rutaLocal();
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler(RUTA_HTTP + "**")
                .addResourceLocations(raizPublica.toUri().toString());
    }

    private String guardar(Path raiz, String carpeta, String extension, InputStream contenido) {
        String clave = ClavesDeArchivo.nueva(carpeta, extension);
        Path destino = raiz.resolve(clave).normalize();
        try {
            Files.createDirectories(destino.getParent());
            Files.copy(contenido, destino, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new UncheckedIOException("No se pudo guardar " + clave, e);
        }
        return clave;
    }

    private void eliminar(Path raiz, String clave) {
        try {
            Files.deleteIfExists(raiz.resolve(ClavesDeArchivo.validar(clave)).normalize());
        } catch (IOException e) {
            throw new UncheckedIOException("No se pudo eliminar " + clave, e);
        }
    }
}
