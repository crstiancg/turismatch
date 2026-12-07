package pe.turismomach.compartido.validacion;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.util.Locale;
import java.util.Set;

public class ContrasenaSeguraValidator implements ConstraintValidator<ContrasenaSegura, String> {

    private static final Set<String> COMUNES = Set.of(
            "1234567890", "12345678910", "contraseña1", "contrasena1", "password1", "password12",
            "password123", "qwerty1234", "qwertyuiop1", "123456789a", "a123456789", "abc1234567",
            "iloveyou12", "admin12345", "welcome123", "turismomach1", "peru123456", "puno123456");

    @Override
    public boolean isValid(String valor, ConstraintValidatorContext context) {
        if (valor == null) return false;
        int largo = valor.length();
        if (largo < 10 || largo > 72) return false;
        boolean letra = valor.chars().anyMatch(Character::isLetter);
        boolean numero = valor.chars().anyMatch(Character::isDigit);
        return letra && numero && !COMUNES.contains(valor.toLowerCase(Locale.ROOT));
    }
}
