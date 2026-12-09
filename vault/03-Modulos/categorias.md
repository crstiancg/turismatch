---
modulo: categorias
estado: por probar
depende_de: [compartido]
tags: [modulo]
---
# categorias

## Propósito
La lista **cerrada** de gustos con la que se conecta a la gente: qué le gusta hacer a cada persona (bienvenida), de qué sabe cada anfitrión y de qué va cada salida. Al ser códigos fijos y no texto libre, se pueden cruzar para armar el «Para ti» del inicio. El admin la mantiene desde el panel. Decisión en [[ADR-0016 Acceso solo con cuenta, bienvenida y categorías]].

## Dónde está el código
- Backend: `backend/src/main/java/pe/turismomach/categorias/`
  - Raíz (API pública): `CategoriasApi`
  - `api/`: `CategoriasController` (público), `AdminCategoriasController`
  - `application/`: `CategoriasService` (lista, alta, edición, foto, auditoría), `CategoriasApiImpl`
  - `domain/`: `Categoria`, `ColorCategoria`
  - `infrastructure/`: `CategoriaRepository`
  - `dto/`: `CategoriaDto`, `GuardarCategoriaRequest`
- Migración: `V16__categorias.sql` (también crea `perfil_interes`, `anfitrion_categoria`, `oferta_categoria` y quita `anfitrion.especialidades`)
- Tests: `backend/src/test/java/pe/turismomach/categorias/CategoriasTest.java`
- Frontend: `frontend/src/features/categorias/` y `features/admin/categorias-admin.tsx`

## Modelo (tablas)
- `categoria`: `codigo` (pk, slug de hasta 40), nombre y nombre_en, detalle y detalle_en, `color` (`CHICHA|VIOLETA|INTI|LAGO|SELVA|NARANJA|TURQUESA|MUSGO|ACENTO`), foto_clave, orden, `activa`, version.
- Semilla de 14: montana, playa, gastronomia, cultura, fiestas, naturaleza, aventura, fotografia, arte, relax, deporte, noche, comunidades, selva.
- Las tablas que la usan (FK a `categoria.codigo`) son de cada módulo: `perfil_interes` ([[identidad]]), `anfitrion_categoria` ([[anfitriones]]), `oferta_categoria` ([[ofertas]]).

## API (endpoints)
Público:
- `GET /api/categorias`: las activas, por `orden` y nombre

Admin (`categoria:gestionar`, nuevo permiso del ADMIN):
- `GET /api/admin/categorias` (todas, también las ocultas)
- `POST /api/admin/categorias` · `PUT /api/admin/categorias/{codigo}`
- `POST /api/admin/categorias/{codigo}/foto` (multipart `foto`) · `DELETE /api/admin/categorias/{codigo}/foto`

## Eventos
- Publica: —
- Escucha: —

## API pública para otros módulos (`CategoriasApi`)
`validar(codigos, yaElegidas)`: devuelve los códigos limpios (sin repetir) o responde 400 «Elige categorías de la lista.». La usan [[identidad]], [[anfitriones]] y [[ofertas]].

## Frontend
- `features/categorias/`:
  - `use-categorias.ts`: `useCategorias` (clave `["publico", "categorias"]`), `useNombresCategorias`, `useCategoriasDe`, `nombreCategoria`, `detalleCategoria` (eligen el idioma).
  - `colores.ts`: el color de cada categoría en los tokens de la marca (`COLORES_CATEGORIA`).
  - `chips-categorias.tsx` (mostrar) y `selector-categorias.tsx` (elegir, con máximo).
  - `use-categorias-admin.ts`.
- Admin: `/admin/categorias` (`features/admin/categorias-admin.tsx`): rejilla con la foto y un diálogo para editar nombre, detalle (es/en), color, orden, si está visible y la foto.

## Notas no obvias
- **No se borran, se ocultan** (`activa=false`): hay perfiles, anfitriones y salidas que ya las usan. Una oculta deja de aparecer para elegir, pero **sigue valiendo para quien ya la tenía**: por eso `validar` recibe `yaElegidas`. Así editar un perfil viejo no falla.
- El código nace del nombre (`Slugs.de`) y no cambia nunca, aunque se renombre: es lo que guardan las otras tablas. Si ya existe, 409.
- En los datos demo, la foto de cada categoría sale de una foto real ya descargada (`DatosDemo.FOTO_DE_CATEGORIA`).

## Pendientes
- Medir si el «Para ti» acierta (clics, salidas a las que se suman) antes de complicar la fórmula.

## Historial
- 2026-12-09: módulo creado: lista de 14, panel admin, bienvenida, anfitriones y salidas con categorías, y «Para ti» en el inicio
- 2026-12-09: un ícono propio por categoría (`icono-categoria.tsx`): nevado, sol en el mar, olla de barro, chakana, banderines, hoja, parapente, cámara, manta de Taquile, aguas termales, pelota, copa, casitas y palmera; se ven en los chips, el selector y el mosaico
