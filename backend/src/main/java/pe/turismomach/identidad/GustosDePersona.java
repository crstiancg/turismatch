package pe.turismomach.identidad;

import org.jspecify.annotations.Nullable;

import java.util.List;

/**
 * Lo que otros módulos necesitan para recomendar: qué le gusta (códigos de categorías) y de qué departamento del
 * Perú es (slug, o null si es de otro país o no lo dijo).
 */
public record GustosDePersona(List<String> intereses, @Nullable String region) {

    public static final GustosDePersona NINGUNO = new GustosDePersona(List.of(), null);
}
