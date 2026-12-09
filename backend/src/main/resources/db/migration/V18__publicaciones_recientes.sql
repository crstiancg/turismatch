-- Las publicaciones de todos los anfitriones, de la más nueva a la más antigua, para el inicio.
create index ix_publicacion_recientes on publicacion (created_at desc, id desc) where not oculta;
