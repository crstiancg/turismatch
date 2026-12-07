---
tags: [arquitectura]
---
# Estructura del repositorio

```
turismomach/
├── CLAUDE.md                instrucciones para el asistente
├── README.md                cómo arrancar en local
├── backend/                 Spring Boot + Spring Modulith (pe.turismomach) · ver [[Convenciones backend]]
│   ├── pom.xml · mvnw(.cmd) · .env.example (variables de producción)
│   ├── config/application-dev.yml   secretos locales (gitignored)
│   ├── almacenamiento-local/        archivos subidos en desarrollo (gitignored)
│   └── src/main/java/pe/turismomach/
│       ├── compartido/      módulo abierto: BaseEntity, ApiResponse, AppException, almacenamiento
│       ├── config/          seguridad, OpenAPI, JPA
│       └── sistema/         estado del sistema ([[sistema]])
├── frontend/                Next.js 16 · ver [[Convenciones frontend]]
├── vault/                   este vault de Obsidian
└── .github/workflows/ci.yml backend (mvnw verify) + frontend (lint, typecheck, test, build)
```

Desarrollo sin Docker: ver [[ADR-0004 Desarrollo local sin Docker]].
