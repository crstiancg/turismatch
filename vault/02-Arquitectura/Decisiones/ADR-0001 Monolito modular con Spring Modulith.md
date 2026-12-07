---
tags: [adr]
estado: aceptada
fecha: 2026-12-07
---
# ADR-0001 Monolito modular con Spring Modulith

**Contexto.** El sistema debe poder crecer a muchos usuarios, pero un equipo pequeño no puede operar microservicios desde el inicio.

**Decisión.** Un solo despliegue de Spring Boot, dividido en módulos de dominio con límites verificados por Spring Modulith y comunicados por eventos.

**Consecuencias.** Despliegue y operación simples. Si un módulo lo necesita (por ejemplo [[chat]]), se puede extraer como servicio, porque ya se comunica por eventos.
