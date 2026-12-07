-- Reportes de la comunidad y su resolución por el admin.

create table reporte (
    id             uuid primary key,
    reportante_id  uuid          not null references cuenta (id),
    tipo           varchar(20)   not null check (tipo in ('USUARIO', 'OFERTA', 'RESENA', 'MENSAJE')),
    -- Id del objeto reportado (cuenta, oferta, reseña o mensaje): sin FK porque apunta a tablas distintas.
    objetivo_id    uuid          not null,
    motivo         varchar(20)   not null check (motivo in ('SPAM', 'FRAUDE', 'ACOSO', 'INAPROPIADO', 'OTRO')),
    detalle        varchar(1000),
    estado         varchar(20)   not null default 'PENDIENTE' check (estado in ('PENDIENTE', 'RESUELTO', 'DESCARTADO')),
    accion         varchar(30),
    nota_admin     varchar(500),
    resuelto_por   uuid,
    resuelto_en    timestamptz,
    created_at     timestamptz   not null,
    updated_at     timestamptz   not null,
    version        bigint        not null default 0
);
-- Una persona no repite el mismo reporte mientras está pendiente.
create unique index ux_reporte_pendiente on reporte (reportante_id, tipo, objetivo_id) where estado = 'PENDIENTE';
create index ix_reporte_estado on reporte (estado, created_at);
create index ix_reporte_objetivo on reporte (tipo, objetivo_id);
