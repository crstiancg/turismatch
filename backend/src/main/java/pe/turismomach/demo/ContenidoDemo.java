package pe.turismomach.demo;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/** Lo que trae {@code datos-demo/demo.json} y {@code datos-demo/creditos.json}. */
final class ContenidoDemo {

    private ContenidoDemo() {
    }

    record Archivo(List<Anfitrion> anfitriones, List<Viajero> viajeros, List<Resena> resenas, List<List<String>> chat) {
    }

    /** {@code region}: slug del departamento; {@code categorias}: códigos de categorías (también los de sus salidas). */
    record Anfitrion(String usuario, String nombre, String ciudad, String bio, String presentacion, String idiomas,
                     String region, List<String> categorias, List<String> lugares, List<Oferta> ofertas) {
    }

    /** {@code pais}: ISO alfa-2; {@code region}: slug del departamento si es del Perú; {@code intereses}: categorías. */
    record Viajero(String usuario, String nombre, String ciudad, String bio, String idiomas, String pais, String region,
                   List<String> intereses) {
    }

    record Oferta(String lugar, String titulo, String descripcion, int duracionMin, int cupos, BigDecimal precio,
                  String punto, String idiomas, int hora) {
    }

    record Resena(int estrellas, String texto) {
    }

    /**
     * Una publicación de {@code publicaciones.json} ({@code usuario del anfitrión → sus publicaciones}).
     *
     * @param dias  hace cuántos días se publicó
     * @param lugar slug del lugar, o null
     * @param fotos archivos relativos a {@code fotos/}, en orden (la primera es la portada)
     */
    record PublicacionDemo(int dias, String lugar, List<String> fotos, String texto) {
    }

    record Foto(String archivo, String autor, String licencia, String fuente) {

        /** Cabe en {@code lugar_foto.credito} (120). */
        String credito() {
            String texto = autor + " · " + licencia + " · Wikimedia Commons";
            return texto.length() <= 120 ? texto : texto.substring(0, 119) + "…";
        }
    }

    /** {@code creditos.json}: slug del lugar → sus fotos; la primera es la portada. */
    record Creditos(Map<String, List<Foto>> porLugar) {
    }
}
