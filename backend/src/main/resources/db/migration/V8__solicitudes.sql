-- Solicitudes: un viajero pide unirse a una oferta; el anfitrión acepta o rechaza.

create table solicitud (
    id             uuid primary key,
    oferta_id      uuid          not null references oferta (id),
    viajero_id     uuid          not null references cuenta (id),
    -- Copia del anfitrión de la oferta: la bandeja del anfitrión filtra por aquí sin cruzar módulos.
    anfitrion_id   uuid          not null references cuenta (id),
    personas       integer       not null check (personas between 1 and 10),
    mensaje        varchar(500),
    estado         varchar(20)   not null default 'PENDIENTE'
        check (estado in ('PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'CANCELADA', 'COMPLETADA')),
    motivo         varchar(300),
    respondida_en  timestamptz,
    created_at     timestamptz   not null,
    updated_at     timestamptz   not null,
    version        bigint        not null default 0
);
-- Un viajero tiene como máximo una solicitud viva por oferta.
create unique index ux_solicitud_viva on solicitud (oferta_id, viajero_id) where estado in ('PENDIENTE', 'ACEPTADA');
create index ix_solicitud_viajero on solicitud (viajero_id, created_at desc);
create index ix_solicitud_anfitrion on solicitud (anfitrion_id, estado, created_at desc);
create index ix_solicitud_oferta on solicitud (oferta_id, estado);
