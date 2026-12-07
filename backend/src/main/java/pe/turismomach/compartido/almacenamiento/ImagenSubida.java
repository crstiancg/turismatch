package pe.turismomach.compartido.almacenamiento;

import org.springframework.web.multipart.MultipartFile;
import pe.turismomach.compartido.exception.AppException;

import java.io.IOException;
import java.io.InputStream;
import java.util.Map;

/**
 * Valida una imagen subida por un usuario antes de guardarla: tipo permitido (por su contenido
 * real, no por el nombre del archivo) y tamaño máximo.
 */
public final class ImagenSubida {

    private static final long MAXIMO_BYTES = 8 * 1024 * 1024;
    private static final Map<String, String> TIPOS = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp");

    private ImagenSubida() {}

    /** Devuelve la extensión a usar o lanza 400 con un mensaje claro. */
    public static String validar(MultipartFile archivo) {
        if (archivo == null || archivo.isEmpty()) throw AppException.badRequest("Selecciona una imagen.");
        if (archivo.getSize() > MAXIMO_BYTES) throw AppException.badRequest("La imagen no puede pesar más de 8 MB.");
        String tipo = tipoReal(archivo);
        String extension = TIPOS.get(tipo);
        if (extension == null) throw AppException.badRequest("Formato no permitido. Usa JPG, PNG o WebP.");
        return extension;
    }

    public static String contentType(String extension) {
        return TIPOS.entrySet().stream().filter(e -> e.getValue().equals(extension))
                .map(Map.Entry::getKey).findFirst().orElse("application/octet-stream");
    }

    /** Lee los primeros bytes ("número mágico") para saber el tipo real del archivo. */
    private static String tipoReal(MultipartFile archivo) {
        try (InputStream in = archivo.getInputStream()) {
            byte[] b = in.readNBytes(12);
            if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) return "image/jpeg";
            if (b.length >= 8 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G') return "image/png";
            if (b.length >= 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                    && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') return "image/webp";
            return "desconocido";
        } catch (IOException e) {
            throw AppException.badRequest("No se pudo leer la imagen.");
        }
    }
}
