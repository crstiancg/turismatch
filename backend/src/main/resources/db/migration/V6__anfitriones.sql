-- Verificación de anfitriones y su perfil público.

create table solicitud_verificacion (
    id              uuid primary key,
    cuenta_id       uuid          not null references cuenta (id),
    -- Documentos en almacenamiento PRIVADO. Se borran 30 días después de la decisión (columnas a null).
    dni_clave       varchar(200),
    selfie_clave    varchar(200),
    motivo          varchar(1000) not null,
    presentacion    varchar(1000) not null,
    idiomas         varchar(60)   not null,
    estado          varchar(20)   not null default 'PENDIENTE' check (estado in ('PENDIENTE', 'APROBADA', 'RECHAZADA')),
    observacion     varchar(500),
    revisado_por    uuid,
    revisado_en     timestamptz,
    created_at      timestamptz   not null,
    updated_at      timestamptz   not null,
    version         bigint        not null default 0
);
-- Una sola solicitud pendiente por cuenta.
create unique index ux_solicitud_verificacion_pendiente on solicitud_verificacion (cuenta_id) where estado = 'PENDIENTE';
create index ix_solicitud_verificacion_estado on solicitud_verificacion (estado, created_at);
create index ix_solicitud_verificacion_cuenta on solicitud_verificacion (cuenta_id, created_at desc);

create table anfitrion (
    cuenta_id       uuid primary key references cuenta (id),
    presentacion    varchar(1000) not null,
    idiomas         varchar(60)   not null,
    especialidades  varchar(300),
    -- false mientras la cuenta está suspendida: no aparece en el catálogo.
    activo          boolean       not null default true,
    verificado_en   timestamptz   not null,
    created_at      timestamptz   not null,
    updated_at      timestamptz   not null,
    version         bigint        not null default 0
);

create table anfitrion_lugar (
    cuenta_id  uuid not null references anfitrion (cuenta_id) on delete cascade,
    lugar_id   uuid not null references lugar (id),
    primary key (cuenta_id, lugar_id)
);
create index ix_anfitrion_lugar_lugar on anfitrion_lugar (lugar_id);
