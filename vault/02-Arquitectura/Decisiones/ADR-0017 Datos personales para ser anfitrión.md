---
tags: [adr]
estado: aceptada
fecha: 2026-12-09
---
# ADR-0017 Datos personales para ser anfitrión

**Contexto.**
- Para ser anfitrión solo se pedían la foto del DNI, una selfie, un motivo, la presentación y los idiomas. El equipo no tenía datos con los que cotejar las fotos y nada impedía usar el mismo documento en dos cuentas.
- El usuario pidió que la solicitud fuera «bien armada», como la bienvenida: que llene sus datos personales y que elija los tipos de salidas que arma (las categorías, ver [[ADR-0016 Acceso solo con cuenta, bienvenida y categorías]]).

**Decisión.**
- La solicitud pide, además de lo anterior: nombres, apellidos, tipo de documento (DNI, carné de extranjería o pasaporte) y número, fecha de nacimiento, celular, región (las 25 del Perú) y ciudad o distrito, y de 1 a 6 categorías. **No** se pide la dirección.
- Reglas en el backend (`VerificacionService`), repetidas en el frontend para avisar en cada paso:
  - el número tiene el formato de su tipo (DNI 8 dígitos, CE 9–12, pasaporte 6–12 letras y dígitos) y se guarda limpio;
  - mayor de 18 años (fecha de Lima);
  - un documento ya **aprobado** en otra cuenta no se acepta (409).
- Los datos personales solo los ve el equipo en la cola de verificaciones; en el perfil público aparece solo el nombre de la cuenta. Las categorías pasan al perfil de anfitrión al aprobarla.
- En el frontend la solicitud es un flujo por pasos a pantalla completa (grupo `(acceso)`, oscuro), como la bienvenida.

**Consecuencias.**
- Se guardan datos personales sensibles en `solicitud_verificacion` (V17). Se conservan junto con la solicitud: la retención de 30 días sigue borrando **solo las fotos**. Si más adelante hay que borrar también estos datos, es una tarea nueva.
- Las solicitudes anteriores a V17 no tienen datos (`datos = null` en la cola del admin).
- La lista de regiones del Perú (`RegionesPeru`) pasó de `identidad` a `compartido`, porque ahora la usan dos módulos.
