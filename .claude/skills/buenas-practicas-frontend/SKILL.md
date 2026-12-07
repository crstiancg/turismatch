---
name: buenas-practicas-frontend
description: Principios SOLID adaptados a React, código limpio y reglas del frontend de turismomach (Next.js 16 App Router, TypeScript, Tailwind 4, TanStack Query, react-hook-form + zod). Úsala SIEMPRE antes de escribir, modificar o revisar código en frontend/ (páginas, componentes, hooks, formularios, llamadas a la API o tests).
---

# Buenas prácticas del frontend

Complementa `vault/02-Arquitectura/Convenciones frontend.md` (estructura de carpetas). Para el aspecto visual, usa también la skill `diseno-turismomach`.

> Next.js 16.5 cambió mucho. Antes de usar una API de Next de la que no estés seguro, consulta `frontend/node_modules/next/dist/docs/`. Por ejemplo: `proxy.ts` (ya no `middleware.ts`), Cache Components con `<Suspense>` para datos dinámicos, y `next/root-params` para el idioma.

## SOLID en React

### S: Responsabilidad única
- **Página** (`app/[lang]/…/page.tsx`, Server Component): obtiene el diccionario y los datos del servidor, y compone. Casi sin JSX propio.
- **Componente de feature** (`features/<modulo>/`): una pieza de la experiencia (`TarjetaOferta`, `FormularioLugar`).
- **Hook** (`features/<modulo>/use-*.ts`): datos y lógica (`useOfertasDelLugar(slug)`), sin JSX.
- **Primitiva de UI** (`components/ui/`): visual y genérica, sin conocer el dominio (`Boton`, `Tarjeta`).

Si un componente pasa de ~150 líneas o mezcla obtener datos, lógica y mucho JSX, divídelo.

### O: Abierto/cerrado
Las variantes se extienden por **composición** y `cva` (class-variance-authority), no acumulando props booleanas (`isPrimary`, `isSmall`, `isDanger`…). Ejemplo: `<Boton variante="secundario" tamano="sm">`. Para contenido flexible se pasa `children` o *slots* en lugar de más props.

### L: Sustitución de Liskov
Las primitivas aceptan y reenvían los atributos nativos (`...props` de `HTMLAttributes`, `className` combinado con `cn()`). Así un `<Boton>` funciona donde funciona un `<button>`, con `type`, `disabled`, `aria-*` y eventos.

### I: Segregación de interfaces
Props mínimas: pasa **lo que el componente usa**, no el objeto entero de la API. Con los textos igual: el Server Component pasa `t.sistema`, no el diccionario completo.

### D: Inversión de dependencias
Los componentes **no llaman a `fetch`** ni conocen URLs: usan hooks del feature, que usan el cliente `api` (`lib/api/cliente.ts`). Así cambiar el backend o simularlo en tests no toca la interfaz.

## Reglas del proyecto
- **Server Components por defecto**. `"use client"` solo donde hay estado, efectos o eventos, y lo más abajo posible en el árbol.
- **API**: siempre `api.GET/POST…` con rutas `/api/...`. Los tipos vienen de `esquema.d.ts` (generado): **nunca se escriben tipos de la API a mano**. Si falta un campo, cambia el backend y regenera.
- **Datos en el cliente**: TanStack Query. `queryKey` jerárquica por módulo (`["ofertas", "lugar", slug]`); después de una mutación, invalida la clave afectada.
- **Formularios**: react-hook-form + `zodResolver`. El esquema zod refleja las reglas del backend (mismos límites), y el backend sigue validando.
- **Textos**: ninguno escrito directo en el JSX. Todo en `i18n/diccionarios/es.json` (referencia) y `en.json` con las mismas claves (TypeScript lo exige).
- **Estado global** (zustand) solo para lo que no viene del servidor (sesión en memoria, preferencias). Lo que viene de la API vive en TanStack Query.
- **Estilos**: tokens de `globals.css` (`bg-lago-500`, `text-tinta-suave`, `border-linea`). Nada de hex sueltos ni estilos en línea. Combina clases con `cn()`.
- **Imágenes**: `next/image` con `alt` descriptivo y tamaños declarados.

## Estados que toda vista de datos debe cubrir
Carga (esqueleto o indicador) · error (qué pasó y cómo seguir) · vacío (invitación a actuar) · éxito. Ninguno es opcional.

## Accesibilidad (mínimo exigido)
HTML semántico (`button` para acciones, `a` para navegar), `label` en cada campo, foco visible, navegación completa con teclado, contraste AA, `aria-live` para avisos y respeto de `prefers-reduced-motion`.

## Código limpio
- Nombres en español para el dominio (`ofertasDisponibles`, `alReservar`) y componentes en PascalCase. Archivos en kebab-case (`tarjeta-oferta.tsx`).
- TypeScript estricto: sin `any` y sin `as` para tapar errores. Valida datos externos con zod.
- Funciones puras para la lógica (fáciles de probar) y efectos aislados en hooks.
- KISS / YAGNI / DRY (regla de tres). Sin código comentado ni `console.log` olvidados.

## Tests
- Vitest para lógica pura y hooks (`*.test.ts` junto al archivo), y Testing Library para componentes con comportamiento.
- Playwright (paso 8) para flujos completos: registro, reservar, chatear.

## Antes de dar algo por terminado
`npm run lint && npm run typecheck && npm test`, y `npm run build` si tocaste rutas o configuración. Actualiza la nota del módulo en el vault si cambió la parte del frontend.
