package pe.turismomach.compartido.validacion;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Política única de contraseñas (como {@code @StrongPassword} de la referencia): 10–72 caracteres
 * (72 es el límite real de BCrypt), al menos una letra y un número, y no estar entre las más comunes.
 */
@Documented
@Constraint(validatedBy = ContrasenaSeguraValidator.class)
@Target({ElementType.FIELD, ElementType.PARAMETER, ElementType.RECORD_COMPONENT})
@Retention(RetentionPolicy.RUNTIME)
public @interface ContrasenaSegura {
    String message() default "La contraseña debe tener entre 10 y 72 caracteres, con letras y números, y no ser una contraseña común.";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
