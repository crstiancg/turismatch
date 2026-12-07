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

    record Anfitrion(String usuario, String nombre, String ciudad, String bio, String presentacion, String idiomas,
                     String especialidades, List<String> lugares, List<Oferta> ofertas) {
    }

    record Viajero(String usuario, String nombre, String ciudad, String bio, String idiomas) {
    }

    record Oferta(String lugar, String titulo, String descripcion, int duracionMin, int cupos, BigDecimal precio,
                  String punto, String idiomas, int hora) {
    }

    record Resena(int estrellas, String texto) {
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
