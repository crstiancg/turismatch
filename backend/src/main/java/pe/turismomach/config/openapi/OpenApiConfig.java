package pe.turismomach.config.openapi;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeIn;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

/**
 * Contrato de la API en {@code /v3/api-docs}. El frontend genera sus tipos desde aquí
 * ({@code npm run api:generar}): no se escriben tipos de la API a mano.
 */
@Configuration(proxyBeanMethods = false)
@OpenAPIDefinition(info = @Info(
        title = "turismomach API",
        version = "0.0.1",
        description = "API de turismomach: lugares, anfitriones, ofertas y viajeros"))
@SecurityScheme(
        name = "bearerAuth",
        type = SecuritySchemeType.HTTP,
        scheme = "bearer",
        bearerFormat = "JWT",
        in = SecuritySchemeIn.HEADER)
class OpenApiConfig {}
