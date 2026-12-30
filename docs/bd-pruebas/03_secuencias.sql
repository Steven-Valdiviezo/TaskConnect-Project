-- docs/bd-pruebas/03_secuencias.sql
-- Ajusta los contadores de ID al valor máximo cargado, para que los nuevos registros no choquen.
SELECT setval('public.categoria_id_categoria_seq',         COALESCE((SELECT MAX(id_categoria)     FROM public.categoria), 1));
SELECT setval('public.profesion_id_profesion_seq',         COALESCE((SELECT MAX(id_profesion)     FROM public.profesion), 1));
SELECT setval('public.metodo_pago_id_metodo_pago_seq',     COALESCE((SELECT MAX(id_metodo_pago)   FROM public.metodo_pago), 1));
SELECT setval('public.configuracion_id_configuracion_seq', COALESCE((SELECT MAX(id_configuracion) FROM public.configuracion), 1));