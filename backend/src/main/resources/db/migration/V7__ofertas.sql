-- Ofertas: lo que un anfitrión propone en un lugar, en una fecha, con cupos.

create table oferta (
    id                  uuid primary key,
    anfitrion_id        uuid          not null references cuenta (id),
    lugar_id            uuid          not null references lugar (id),
    titulo              varchar(120)  not null,
    descripcion         text          not null,
    -- UTC; se muestra en la zona horaria de la ciudad del lugar.
    inicio              timestamptz   not null,
    duracion_min        integer       not null check (duracion_min between 30 and 4320),
    cupos_totales       integer       not null check (cupos_totales between 1 and 50),
    -- Se cambia solo con UPDATE condicional atómico (ver OfertaRepository.reservar).
    cupos_reservados    integer       not null default 0,
    -- Referencial: en el MVP no se cobra por la plataforma. 0 = gratis. Solo soles (PEN).
    precio_pen          numeric(10, 2) not null check (precio_pen >= 0),
    punto_encuentro     varchar(300)  not null,
    idiomas             varchar(60)   not null,
    estado              varchar(20)   not null default 'BORRADOR' check (estado in ('BORRADOR', 'PUBLICADA', 'CANCELADA')),
    motivo_cancelacion  varchar(300),
    publicada_en        timestamptz,
    created_at          timestamptz   not null,
    updated_at          timestamptz   not null,
    version             bigint        not null default 0,
    constraint ck_oferta_cupos check (cupos_reservados >= 0 and cupos_reservados <= cupos_totales)
);
create index ix_oferta_estado_inicio on oferta (estado, inicio);
create index ix_oferta_lugar on oferta (lugar_id, estado, inicio);
create index ix_oferta_anfitrion on oferta (anfitrion_id, inicio desc);

create table oferta_foto (
    id          uuid primary key,
    oferta_id   uuid         not null references oferta (id) on delete cascade,
    clave       varchar(200) not null,
    orden       integer      not null default 0,
    created_at  timestamptz  not null
);
create index ix_oferta_foto_oferta on oferta_foto (oferta_id, orden);
