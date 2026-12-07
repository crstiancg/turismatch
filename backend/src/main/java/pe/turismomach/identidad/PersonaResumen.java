package pe.turismomach.identidad;

import org.jspecify.annotations.Nullable;

import java.util.UUID;

/** Lo mínimo para mostrar a una persona en otra pantalla: nombre y foto. */
public record PersonaResumen(UUID id, String nombre, @Nullable String fotoUrl) {

    public static PersonaResumen desconocida(UUID id) {
        return new PersonaResumen(id, "Usuario", null);
    }
}
