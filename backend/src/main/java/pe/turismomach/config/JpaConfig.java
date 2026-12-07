package pe.turismomach.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/** Llena {@code created_at} / {@code updated_at} de {@link pe.turismomach.compartido.domain.BaseEntity}. */
@Configuration(proxyBeanMethods = false)
@EnableJpaAuditing
class JpaConfig {}
