-- Catálogo curado por el admin: región → ciudad → lugar.

-- unaccent() no es inmutable (depende del diccionario), así que no puede usarse en un índice.
-- Este envoltorio fija el diccionario y se declara inmutable para poder indexar la búsqueda.
create or replace function inmutable_unaccent(texto text) returns text
    language sql immutable parallel safe strict
as $$ select public.unaccent('public.unaccent'::regdictionary, texto) $$;

create table region (
    id          uuid primary key,
    nombre      varchar(80)  not null,
    slug        varchar(100) not null unique,
    created_at  timestamptz  not null,
    updated_at  timestamptz  not null,
    version     bigint       not null default 0
);

create table ciudad (
    id            uuid primary key,
    region_id     uuid         not null references region (id),
    nombre        varchar(80)  not null,
    slug          varchar(100) not null unique,
    -- Las ofertas se muestran en la hora local del lugar (IANA).
    zona_horaria  varchar(40)  not null default 'America/Lima',
    created_at    timestamptz  not null,
    updated_at    timestamptz  not null,
    version       bigint       not null default 0
);
create index ix_ciudad_region on ciudad (region_id);

create table lugar (
    id            uuid primary key,
    ciudad_id     uuid          not null references ciudad (id),
    nombre        varchar(120)  not null,
    slug          varchar(140)  not null unique,
    resumen       varchar(200)  not null,
    descripcion   text          not null,
    categoria     varchar(30)   not null
        check (categoria in ('LAGO', 'ISLA', 'ARQUEOLOGIA', 'MIRADOR', 'PUEBLO', 'IGLESIA', 'MUSEO', 'NATURALEZA')),
    latitud       double precision not null check (latitud between -90 and 90),
    longitud      double precision not null check (longitud between -180 and 180),
    -- Calculada desde latitud/longitud: JPA no la mapea, solo la usan las consultas de cercanía.
    ubicacion     geography(Point, 4326)
        generated always as (ST_SetSRID(ST_MakePoint(longitud, latitud), 4326)::geography) stored,
    altitud_m     integer check (altitud_m between -500 and 9000),
    como_llegar   varchar(1000),
    clima         varchar(500),
    consejos      varchar(1000),
    estado        varchar(20)   not null default 'BORRADOR' check (estado in ('BORRADOR', 'PUBLICADO')),
    publicado_en  timestamptz,
    created_at    timestamptz   not null,
    updated_at    timestamptz   not null,
    version       bigint        not null default 0
);
create index ix_lugar_ciudad on lugar (ciudad_id);
create index ix_lugar_estado_categoria on lugar (estado, categoria);
create index ix_lugar_ubicacion on lugar using gist (ubicacion);
create index ix_lugar_nombre_trgm on lugar using gin (inmutable_unaccent(lower(nombre)) gin_trgm_ops);

create table lugar_foto (
    id          uuid primary key,
    lugar_id    uuid         not null references lugar (id) on delete cascade,
    clave       varchar(200) not null,
    credito     varchar(120),
    orden       integer      not null default 0,
    created_at  timestamptz  not null
);
create index ix_lugar_foto_lugar on lugar_foto (lugar_id, orden);
