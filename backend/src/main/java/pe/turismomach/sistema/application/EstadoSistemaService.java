package pe.turismomach.sistema.application;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Service;
import pe.turismomach.compartido.almacenamiento.AlmacenamientoArchivos;
import pe.turismomach.sistema.dto.EstadoSistemaResponse;
import pe.turismomach.sistema.dto.EstadoSistemaResponse.Componente;
import pe.turismomach.sistema.infrastructure.BaseDatosInfo;

import java.time.Instant;

@Service
@RequiredArgsConstructor
@Slf4j
public class EstadoSistemaService {

    private final BaseDatosInfo baseDatos;
    private final AlmacenamientoArchivos almacenamiento;
    private final Environment environment;

    @Value("${spring.application.name}")
    private String aplicacion;

    @Value("${app.version}")
    private String version;

    public EstadoSistemaResponse estado() {
        return new EstadoSistemaResponse(
                aplicacion,
                version,
                String.join(",", environment.getActiveProfiles()),
                Instant.now(),
                estadoBaseDatos(),
                estadoAlmacenamiento());
    }

    private Componente estadoBaseDatos() {
        try {
            return new Componente(true, baseDatos.version());
        } catch (RuntimeException e) {
            log.warn("Base de datos no disponible: {}", e.getMessage());
            return new Componente(false, "No responde");
        }
    }

    private Componente estadoAlmacenamiento() {
        boolean ok = almacenamiento.disponible();
        return new Componente(ok, ok ? almacenamiento.descripcion() : "No responde · " + almacenamiento.descripcion());
    }
}
