-- Avisos dentro de la app. El texto lo arma el frontend con su diccionario a partir de `tipo` y
-- `contexto` (así se traduce a cada idioma); aquí no se guarda texto final.

create table notificacion (
    id             uuid primary key,
    cuenta_id      uuid          not null references cuenta (id),
    tipo           varchar(40)   not null,
    -- A qué apunta el aviso (solicitud, oferta, conversación…) para que el frontend enlace.
    referencia_id  uuid,
    -- Dato corto para el texto: título de la oferta, nombre de una persona…
    contexto       varchar(200),
    leida_en       timestamptz,
    created_at     timestamptz   not null
);
create index ix_notificacion_cuenta on notificacion (cuenta_id, created_at desc);
create index ix_notificacion_no_leidas on notificacion (cuenta_id) where leida_en is null;
