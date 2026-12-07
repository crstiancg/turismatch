package pe.turismomach.config.openapi;

import io.swagger.v3.core.converter.AnnotatedType;
import io.swagger.v3.core.converter.ModelConverter;
import io.swagger.v3.core.converter.ModelConverterContext;
import io.swagger.v3.oas.models.media.Schema;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;

import java.lang.reflect.ParameterizedType;
import java.lang.reflect.RecordComponent;
import java.lang.reflect.Type;
import java.util.Iterator;

/**
 * Regla del contrato: <b>todo campo de un record de turismomach es obligatorio, salvo que esté
 * anotado con {@link Nullable}</b> (JSpecify).
 *
 * <p>Sin esto, springdoc publica todos los campos como opcionales y el cliente TypeScript
 * generado obliga a comprobar {@code undefined} en cada acceso, aunque el backend siempre los
 * mande. Ejemplo: {@code record ApiResponse<T>(boolean success, @Nullable String message, ...)}.
 */
@Component
class CamposObligatoriosEnContrato implements ModelConverter {

    private static final String PAQUETE = "pe.turismomach";

    @Override
    public Schema<?> resolve(AnnotatedType type, ModelConverterContext context, Iterator<ModelConverter> chain) {
        Schema<?> schema = chain.hasNext() ? chain.next().resolve(type, context, chain) : null;
        if (schema == null || type.getType() == null) return schema;

        Class<?> clase = claseDe(type.getType());
        if (clase == null || !clase.isRecord() || !clase.getPackageName().startsWith(PAQUETE)) return schema;

        Schema<?> modelo = modeloReal(schema, context);
        if (modelo == null || modelo.getProperties() == null) return schema;

        for (RecordComponent campo : clase.getRecordComponents()) {
            boolean anulable = campo.getAnnotatedType().isAnnotationPresent(Nullable.class)
                    || campo.isAnnotationPresent(Nullable.class);
            boolean yaEsta = modelo.getRequired() != null && modelo.getRequired().contains(campo.getName());
            if (!anulable && !yaEsta && modelo.getProperties().containsKey(campo.getName())) {
                modelo.addRequiredItem(campo.getName());
            }
        }
        return schema;
    }

    /**
     * Clase "cruda" del tipo. Springdoc puede pasar una {@code Class}, un {@code ParameterizedType}
     * o un {@code JavaType} de Jackson (según la versión); este último expone {@code getRawClass()}.
     */
    private static Class<?> claseDe(Type tipo) {
        if (tipo instanceof Class<?> c) return c;
        if (tipo instanceof ParameterizedType p && p.getRawType() instanceof Class<?> c) return c;
        try {
            return (Class<?>) tipo.getClass().getMethod("getRawClass").invoke(tipo);
        } catch (ReflectiveOperationException | ClassCastException e) {
            return null;
        }
    }

    /** El esquema puede llegar como referencia ($ref): se busca el modelo ya definido. */
    private static Schema<?> modeloReal(Schema<?> schema, ModelConverterContext context) {
        if (schema.get$ref() == null) return schema;
        String nombre = schema.get$ref().substring(schema.get$ref().lastIndexOf('/') + 1);
        return context.getDefinedModels().get(nombre);
    }
}
