-- Extensiones que usa el sistema. Van primero porque las tablas de los módulos dependen de ellas.
create extension if not exists postgis;   -- ubicaciones y consultas "cerca de mí" (lugares, ofertas)
create extension if not exists citext;    -- textos sin distinguir mayúsculas (correos)
create extension if not exists pg_trgm;   -- búsqueda por similitud, tolera errores de escritura
create extension if not exists unaccent;  -- buscar "titicaca" encuentra "Titicaca" y "Puno" sin tildes
