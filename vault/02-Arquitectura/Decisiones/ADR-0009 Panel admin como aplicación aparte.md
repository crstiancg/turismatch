---
tags: [adr]
estado: aceptada
fecha: 2026-12-07
---
# ADR-0009 Panel admin como aplicación aparte

**Contexto.** El panel admin vivía dentro del marco de la app (la misma cabecera, las pestañas del celular y el enlace "Admin" entre las secciones del usuario). El usuario pidió que esté completamente fuera de la vista del usuario, como otra página.

**Decisión.**
- Las páginas de viajeros y anfitriones se mueven al grupo de rutas `app/[lang]/(app)/`, cuyo layout dibuja el marco de la app. El grupo no cambia ninguna URL.
- `app/[lang]/admin/` queda fuera del grupo y su layout dibuja otro marco: barra lateral propia con la marca y la etiqueta "Admin", y la salida "Volver a la app".
- El layout raíz `app/[lang]/layout.tsx` conserva solo lo común: `html`, `body`, providers y la conexión de tiempo real.
- La protección no cambia: cada página de `/admin` usa `SoloAdmin` y el backend exige ADMIN en cada endpoint. El marco del admin solo se dibuja para quien tiene el rol (`SoloAdminSilencioso`).

**Consecuencias.**
- Una página nueva tiene que ir en `(app)/` o en `admin/` según quién la usa.
- Entrar o salir del panel cambia todo el marco. No hay recarga completa porque comparten el layout raíz.
- Si algún día el panel se separa en otro dominio o despliegue, ya está aislado en su carpeta.
