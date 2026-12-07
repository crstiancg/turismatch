-- Registro de acciones de administración (compartido.auditoria.Auditoria).
create table auditoria (
    id            uuid primary key,
    actor_id      uuid not null,
    accion        varchar(60) not null,
    objetivo_tipo varchar(30) not null,
    objetivo_id   varchar(60) not null,
    detalle       varchar(500),
    created_at    timestamptz not null
);
create index auditoria_objetivo_idx on auditoria (objetivo_tipo, objetivo_id);
create index auditoria_created_idx on auditoria (created_at desc);
