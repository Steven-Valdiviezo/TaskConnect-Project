--
-- PostgreSQL database dump
--

\restrict lYEc4ALfCsRFfZ6T8EIXrg6TLxdhaOjUlX5OhL0i4nHQr9C6Ayc1upqB3ftE3gd

-- Dumped from database version 17.6
-- Dumped by pg_dump version 18.3

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: categoria; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.categoria (id_categoria, nombre_categoria) VALUES (1, 'Desarrollo Web');
INSERT INTO public.categoria (id_categoria, nombre_categoria) VALUES (2, 'Diseño Gráfico');
INSERT INTO public.categoria (id_categoria, nombre_categoria) VALUES (3, 'Soporte técnico');
INSERT INTO public.categoria (id_categoria, nombre_categoria) VALUES (4, 'Edición audiovisual');
INSERT INTO public.categoria (id_categoria, nombre_categoria) VALUES (5, 'Creación de contenido');
INSERT INTO public.categoria (id_categoria, nombre_categoria) VALUES (6, 'Asistencia virtual');
INSERT INTO public.categoria (id_categoria, nombre_categoria) VALUES (7, 'Traducción y legal');


--
-- Data for Name: configuracion; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.configuracion (id_configuracion, clave, valor, descripcion, fecha_actualizacion) VALUES (1, 'tarifa_iva', 0.1500, 'Tarifa general del IVA en Ecuador (SRI)', '2026-10-24 22:10:36.922218');


--
-- Data for Name: metodo_pago; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.metodo_pago (id_metodo_pago, nombre, descripcion) VALUES (1, 'Transferencia', 'Transferencia bancaria simulada');
INSERT INTO public.metodo_pago (id_metodo_pago, nombre, descripcion) VALUES (2, 'Tarjeta de crédito', 'Pago simulado con tarjeta');


--
-- Data for Name: profesion; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.profesion (id_profesion, nombre, descripcion) VALUES (1, 'Desarrollador Full Stack', 'Desarrollo frontend y backend');
INSERT INTO public.profesion (id_profesion, nombre, descripcion) VALUES (2, 'Diseñador UX/UI', 'Diseño de interfaces y experiencia de usuario');


--
-- Name: categoria_id_categoria_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.categoria_id_categoria_seq', 9, true);


--
-- Name: configuracion_id_configuracion_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.configuracion_id_configuracion_seq', 1, true);


--
-- Name: metodo_pago_id_metodo_pago_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.metodo_pago_id_metodo_pago_seq', 2, true);


--
-- Name: profesion_id_profesion_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.profesion_id_profesion_seq', 2, true);


--
-- PostgreSQL database dump complete
--

\unrestrict lYEc4ALfCsRFfZ6T8EIXrg6TLxdhaOjUlX5OhL0i4nHQr9C6Ayc1upqB3ftE3gd

