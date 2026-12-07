package pe.turismomach;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

import java.util.TimeZone;

@SpringBootApplication
@ConfigurationPropertiesScan
public class TurismomachApplication {

	/**
	 * Toda la aplicación trabaja en UTC: hay usuarios de cualquier país y lugares en varias
	 * regiones. Las fechas se guardan como {@code Instant} en columnas {@code timestamptz} y se
	 * muestran en la zona del lugar o del usuario. Fijarlo aquí evita que el resultado dependa de
	 * la zona de la máquina donde corre (la referencia fijaba America/Lima; aquí no aplica).
	 */
	public static void main(String[] args) {
		TimeZone.setDefault(TimeZone.getTimeZone("UTC"));
		SpringApplication.run(TurismomachApplication.class, args);
	}
}
