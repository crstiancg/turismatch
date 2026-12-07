package pe.turismomach.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

/** Tareas programadas (limpieza de tokens vencidos, etc.). */
@Configuration
@EnableScheduling
class ProgramacionConfig {}
