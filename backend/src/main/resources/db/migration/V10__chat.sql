-- Chat: una conversación por solicitud aceptada, entre el viajero y el anfitrión.

create table conversacion (
    id                     uuid primary key,
    solicitud_id           uuid          not null unique references solicitud (id),
    oferta_titulo          varchar(120)  not null,
    viajero_id             uuid          not null references cuenta (id),
    anfitrion_id           uuid          not null references cuenta (id),
    ultimo_mensaje_en      timestamptz,
    -- Hasta cuándo leyó cada participante: lo posterior (del otro) cuenta como no leído.
    viajero_leido_hasta    timestamptz,
    anfitrion_leido_hasta  timestamptz,
    created_at             timestamptz   not null,
    updated_at             timestamptz   not null,
    version                bigint        not null default 0
);
create index ix_conversacion_viajero on conversacion (viajero_id, ultimo_mensaje_en desc nulls last);
create index ix_conversacion_anfitrion on conversacion (anfitrion_id, ultimo_mensaje_en desc nulls last);

create table mensaje (
    id               uuid primary key,
    conversacion_id  uuid           not null references conversacion (id) on delete cascade,
    autor_id         uuid           not null references cuenta (id),
    texto            varchar(2000)  not null,
    -- La moderación oculta, no borra: el texto queda para revisar reportes.
    oculto           boolean        not null default false,
    created_at       timestamptz    not null
);
create index ix_mensaje_conversacion on mensaje (conversacion_id, created_at desc);
