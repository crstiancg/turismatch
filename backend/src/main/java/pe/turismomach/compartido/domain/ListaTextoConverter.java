package pe.turismomach.compartido.domain;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.Arrays;
import java.util.List;

/**
 * Lista corta de códigos guardada como texto separado por comas (p. ej. idiomas "es,en,qu").
 * Para listas largas o que se consultan por elemento, usar una tabla.
 */
@Converter
public class ListaTextoConverter implements AttributeConverter<List<String>, String> {

    @Override
    public String convertToDatabaseColumn(List<String> lista) {
        return lista == null || lista.isEmpty() ? null : String.join(",", lista);
    }

    @Override
    public List<String> convertToEntityAttribute(String texto) {
        if (texto == null || texto.isBlank()) return List.of();
        return Arrays.stream(texto.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();
    }
}
