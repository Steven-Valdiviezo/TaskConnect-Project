--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 18.3

-- Started on 2026-12-08 17:37:55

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
-- TOC entry 19 (class 2615 OID 2200)
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--



--
-- TOC entry 4030 (class 0 OID 0)
-- Dependencies: 19
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS 'standard public schema';


--
-- TOC entry 415 (class 1255 OID 17480)
-- Name: fn_aceptar_propuesta(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_aceptar_propuesta() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    UPDATE propuesta SET estado = 'aceptada'
    WHERE id_proyecto = NEW.id_proyecto AND id_freelancer = NEW.id_freelancer;
    RETURN NEW;
END;
$$;


--
-- TOC entry 416 (class 1255 OID 17481)
-- Name: fn_auditoria(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_auditoria() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO auditoria(tabla, operacion, id_registro, datos_nuevos)
        VALUES (TG_TABLE_NAME, TG_OP, (row_to_json(NEW)->>TG_ARGV[0])::INT, row_to_json(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO auditoria(tabla, operacion, id_registro, datos_anteriores, datos_nuevos)
        VALUES (TG_TABLE_NAME, TG_OP, (row_to_json(NEW)->>TG_ARGV[0])::INT, row_to_json(OLD), row_to_json(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO auditoria(tabla, operacion, id_registro, datos_anteriores)
        VALUES (TG_TABLE_NAME, TG_OP, (row_to_json(OLD)->>TG_ARGV[0])::INT, row_to_json(OLD));
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$;


--
-- TOC entry 417 (class 1255 OID 17482)
-- Name: fn_calcular_comision(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_calcular_comision() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
    tasa_comision NUMERIC := 0.10;   -- 10% (5% cliente + 5% freelancer)
    v_tarifa_iva  NUMERIC;
BEGIN
    SELECT valor INTO v_tarifa_iva FROM configuracion WHERE clave = 'tarifa_iva';
    v_tarifa_iva := COALESCE(v_tarifa_iva, 0.15);

    NEW.comision   := ROUND(NEW.monto * tasa_comision, 2);
    NEW.tarifa_iva := v_tarifa_iva;
    NEW.iva        := ROUND(NEW.monto * v_tarifa_iva, 2);
    RETURN NEW;
END;
$$;


--
-- TOC entry 418 (class 1255 OID 17483)
-- Name: fn_calcular_reputacion(integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_calcular_reputacion(p_id_freelancer integer) RETURNS numeric
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_promedio NUMERIC;
    v_id_usuario INT;
BEGIN
    -- Se obtiene el id_usuario asociado al freelancer
    SELECT id_usuario INTO v_id_usuario FROM freelancer WHERE id_freelancer = p_id_freelancer;

    -- Se calcula el promedio en la tabla calificacion usando el id_usuario del freelancer
    SELECT ROUND(AVG(puntuacion),2) INTO v_promedio 
    FROM calificacion 
    WHERE id_calificado = v_id_usuario;
    
    RETURN COALESCE(v_promedio, 0);
END;
$$;


--
-- TOC entry 419 (class 1255 OID 17484)
-- Name: fn_calificacion_bloquear_delete(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_calificacion_bloquear_delete() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    RAISE EXCEPTION 'Una calificación es inmutable, no se puede eliminar';
    RETURN NULL;
END;
$$;


--
-- TOC entry 420 (class 1255 OID 17485)
-- Name: fn_calificacion_bloquear_edicion(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_calificacion_bloquear_edicion() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    RAISE EXCEPTION 'Una calificación es inmutable, no se puede editar';
    RETURN NULL;
END;
$$;


--
-- TOC entry 421 (class 1255 OID 17486)
-- Name: fn_cerrar_propuestas(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_cerrar_propuestas() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    UPDATE propuesta SET estado = 'rechazada'
    WHERE id_proyecto = NEW.id_proyecto AND id_freelancer <> NEW.id_freelancer;
    RETURN NEW;
END;
$$;


--
-- TOC entry 422 (class 1255 OID 17487)
-- Name: fn_cliente_bloquear_cambio_usuario(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_cliente_bloquear_cambio_usuario() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF NEW.id_usuario <> OLD.id_usuario THEN
        RAISE EXCEPTION 'No se permite reasignar el usuario de un perfil cliente existente';
    END IF;
    RETURN NEW;
END;
$$;


--
-- TOC entry 423 (class 1255 OID 17488)
-- Name: fn_cliente_esta_activo(integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_cliente_esta_activo(p_id_cliente integer) RETURNS boolean
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_estado usuario.estado%TYPE;
BEGIN
    SELECT u.estado INTO v_estado
    FROM cliente c JOIN usuario u ON u.id_usuario = c.id_usuario
    WHERE c.id_cliente = p_id_cliente;
    RETURN v_estado = 'activo';
END;
$$;


--
-- TOC entry 424 (class 1255 OID 17489)
-- Name: fn_cliente_validar_usuario(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_cliente_validar_usuario() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_rol usuario.rol%TYPE;
    v_estado usuario.estado%TYPE;
BEGIN
    SELECT rol, estado INTO v_rol, v_estado FROM usuario WHERE id_usuario = NEW.id_usuario;

    IF v_rol IS NULL THEN
        RAISE EXCEPTION 'El usuario % no existe', NEW.id_usuario;
    END IF;

    IF v_rol <> 'cliente' THEN
        RAISE EXCEPTION 'El usuario % no tiene rol cliente (rol actual: %)', NEW.id_usuario, v_rol;
    END IF;

    IF v_estado <> 'activo' THEN
        RAISE EXCEPTION 'No se puede crear un perfil cliente para un usuario inactivo (id_usuario: %)', NEW.id_usuario;
    END IF;

    RETURN NEW;
END;
$$;


--
-- TOC entry 425 (class 1255 OID 17490)
-- Name: fn_contrato_bloquear_delete_fisico(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_contrato_bloquear_delete_fisico() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    RAISE EXCEPTION 'No se permite eliminar físicamente un contrato.';
    RETURN NULL;
END;
$$;


--
-- TOC entry 426 (class 1255 OID 17491)
-- Name: fn_contrato_bloquear_edicion_campos(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_contrato_bloquear_edicion_campos() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF NEW.id_proyecto <> OLD.id_proyecto
       OR NEW.id_freelancer <> OLD.id_freelancer
       OR NEW.fecha_inicio <> OLD.fecha_inicio THEN
        RAISE EXCEPTION 'No se pueden modificar el proyecto, freelancer o fecha_inicio de un contrato existente';
    END IF;

    IF NEW.fecha_fin IS DISTINCT FROM OLD.fecha_fin AND NEW.fecha_fin < OLD.fecha_fin THEN
        RAISE EXCEPTION 'La fecha_fin de un contrato solo puede extenderse, no acortarse (actual: %, intentada: %)', OLD.fecha_fin, NEW.fecha_fin;
    END IF;

    RETURN NEW;
END;
$$;


--
-- TOC entry 427 (class 1255 OID 17492)
-- Name: fn_contrato_reabrir_proyecto(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_contrato_reabrir_proyecto() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF NEW.estado = 'cancelado' AND OLD.estado = 'activo' THEN
        UPDATE proyecto
        SET estado = 'abierto'
        WHERE id_proyecto = NEW.id_proyecto
          AND estado = 'ejecucion';
    END IF;
    RETURN NEW;
END;
$$;


--
-- TOC entry 428 (class 1255 OID 17493)
-- Name: fn_freelancer_bloquear_cambio_usuario(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_freelancer_bloquear_cambio_usuario() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF NEW.id_usuario <> OLD.id_usuario THEN
        RAISE EXCEPTION 'No se permite reasignar el usuario de un perfil freelancer existente';
    END IF;
    RETURN NEW;
END;
$$;


--
-- TOC entry 429 (class 1255 OID 17494)
-- Name: fn_freelancer_esta_activo(integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_freelancer_esta_activo(p_id_freelancer integer) RETURNS boolean
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_estado usuario.estado%TYPE;
BEGIN
    SELECT u.estado INTO v_estado
    FROM freelancer f JOIN usuario u ON u.id_usuario = f.id_usuario
    WHERE f.id_freelancer = p_id_freelancer;
    RETURN v_estado = 'activo';
END;
$$;


--
-- TOC entry 430 (class 1255 OID 17495)
-- Name: fn_freelancer_validar_usuario(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_freelancer_validar_usuario() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_rol usuario.rol%TYPE;
    v_estado usuario.estado%TYPE;
BEGIN
    SELECT rol, estado INTO v_rol, v_estado FROM usuario WHERE id_usuario = NEW.id_usuario;

    IF v_rol IS NULL THEN
        RAISE EXCEPTION 'El usuario % no existe', NEW.id_usuario;
    END IF;

    IF v_rol <> 'freelancer' THEN
        RAISE EXCEPTION 'El usuario % no tiene rol freelancer (rol actual: %)', NEW.id_usuario, v_rol;
    END IF;

    IF v_estado <> 'activo' THEN
        RAISE EXCEPTION 'No se puede crear un perfil freelancer para un usuario inactivo (id_usuario: %)', NEW.id_usuario;
    END IF;

    RETURN NEW;
END;
$$;


--
-- TOC entry 431 (class 1255 OID 17496)
-- Name: fn_mayusculas_usuario(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_mayusculas_usuario() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.nombre := UPPER(NEW.nombre);
    RETURN NEW;
END;
$$;


--
-- TOC entry 432 (class 1255 OID 17497)
-- Name: fn_mensaje_bloquear_delete_fisico(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_mensaje_bloquear_delete_fisico() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    RAISE EXCEPTION 'No se permite eliminar un mensaje, la conversación es inmutable';
    RETURN NULL;
END;
$$;


--
-- TOC entry 433 (class 1255 OID 17498)
-- Name: fn_mensaje_bloquear_edicion(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_mensaje_bloquear_edicion() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF NEW.remitente <> OLD.remitente
       OR NEW.destinatario <> OLD.destinatario
       OR NEW.contenido <> OLD.contenido
       OR NEW.fecha_envio <> OLD.fecha_envio THEN
        RAISE EXCEPTION 'Un mensaje es inmutable: no se puede editar su contenido, remitente, destinatario ni fecha';
    END IF;

    IF OLD.leido = TRUE AND NEW.leido = FALSE THEN
        RAISE EXCEPTION 'No se puede marcar un mensaje como no leído una vez leído';
    END IF;

    RETURN NEW;
END;
$$;


--
-- TOC entry 434 (class 1255 OID 17499)
-- Name: fn_no_propuesta_proyecto_cerrado(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_no_propuesta_proyecto_cerrado() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
v_estado VARCHAR(20);
BEGIN
    SELECT estado INTO v_estado FROM proyecto WHERE id_proyecto = NEW.id_proyecto;
    IF v_estado <> 'abierto' THEN
        RAISE EXCEPTION 'No se pueden enviar propuestas porque el proyecto no esta abierto.';
    END IF;
    RETURN NEW;
END;
$$;


--
-- TOC entry 435 (class 1255 OID 17500)
-- Name: fn_propuesta_bloquear_delete(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_propuesta_bloquear_delete() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF OLD.estado NOT IN ('pendiente', 'rechazada') THEN
        RAISE EXCEPTION 'Solo se pueden eliminar propuestas pendientes o rechazadas (estado actual: %)', OLD.estado;
    END IF;
    RETURN OLD;
END;
$$;


--
-- TOC entry 436 (class 1255 OID 17501)
-- Name: fn_proyecto_bloquear_delete_fisico(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_proyecto_bloquear_delete_fisico() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    RAISE EXCEPTION 'No se permite eliminar físicamente un proyecto.';
    RETURN NULL;
END;
$$;


--
-- TOC entry 437 (class 1255 OID 17502)
-- Name: fn_proyecto_en_progreso(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_proyecto_en_progreso() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    UPDATE proyecto SET estado = 'ejecucion' WHERE id_proyecto = NEW.id_proyecto;
    RETURN NEW;
END;
$$;


--
-- TOC entry 438 (class 1255 OID 17503)
-- Name: fn_proyecto_finalizado(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_proyecto_finalizado() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF NEW.estado = 'completado' THEN
        UPDATE proyecto SET estado = 'finalizado' WHERE id_proyecto = NEW.id_proyecto;
    END IF;
    RETURN NEW;
END;
$$;


--
-- TOC entry 439 (class 1255 OID 17504)
-- Name: fn_proyecto_validar_cliente(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_proyecto_validar_cliente() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF NOT fn_cliente_esta_activo(NEW.id_cliente) THEN
        RAISE EXCEPTION 'El cliente % no está activo, no puede publicar proyectos', NEW.id_cliente;
    END IF;
    RETURN NEW;
END;
$$;


--
-- TOC entry 440 (class 1255 OID 17505)
-- Name: fn_usuario_bloquear_cambio_rol(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_usuario_bloquear_cambio_rol() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF NEW.rol <> OLD.rol THEN
        RAISE EXCEPTION 'No se permite cambiar el rol de un usuario una vez creado (actual: %, intentado: %)', OLD.rol, NEW.rol;
    END IF;
    RETURN NEW;
END;
$$;


--
-- TOC entry 441 (class 1255 OID 17506)
-- Name: fn_usuario_bloquear_delete_fisico(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_usuario_bloquear_delete_fisico() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    RAISE EXCEPTION 'No se permite eliminar físicamente un usuario. Use la baja lógica (estado = inactivo).';
    RETURN NULL;
END;
$$;


--
-- TOC entry 442 (class 1255 OID 17507)
-- Name: fn_validar_calificacion(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_validar_calificacion() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_estado VARCHAR(20);
    v_id_usuario_cliente INT;
    v_id_usuario_freelancer INT;
BEGIN
    SELECT c.estado, cl.id_usuario, fr.id_usuario
    INTO v_estado, v_id_usuario_cliente, v_id_usuario_freelancer
    FROM contrato c
    JOIN proyecto p ON p.id_proyecto = c.id_proyecto
    JOIN cliente cl ON cl.id_cliente = p.id_cliente
    JOIN freelancer fr ON fr.id_freelancer = c.id_freelancer
    WHERE c.id_contrato = NEW.id_contrato;

    IF v_estado IS NULL THEN
        RAISE EXCEPTION 'El contrato % no existe.', NEW.id_contrato;
    END IF;

    IF v_estado <> 'completado' THEN
        RAISE EXCEPTION 'Solo se pueden registrar calificaciones para contratos completados.';
    END IF;

    IF NOT (
        (NEW.id_calificador = v_id_usuario_cliente AND NEW.id_calificado = v_id_usuario_freelancer)
        OR (NEW.id_calificador = v_id_usuario_freelancer AND NEW.id_calificado = v_id_usuario_cliente)
    ) THEN
        RAISE EXCEPTION 'El calificador y el calificado deben ser exactamente el cliente y el freelancer del contrato %.', NEW.id_contrato;
    END IF;

    RETURN NEW;
END;
$$;


--
-- TOC entry 443 (class 1255 OID 17508)
-- Name: fn_validar_cancelacion_contrato(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_validar_cancelacion_contrato() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF NEW.estado <> OLD.estado THEN
        IF NOT (
            (OLD.estado = 'activo' AND NEW.estado IN ('completado', 'cancelado'))
            OR (OLD.estado = 'completado' AND NEW.estado = 'activo')
        ) THEN
            RAISE EXCEPTION 'Transición de estado no permitida en contrato % (de % a %)', OLD.id_contrato, OLD.estado, NEW.estado;
        END IF;
    END IF;
    RETURN NEW;
END;
$$;


--
-- TOC entry 444 (class 1255 OID 17509)
-- Name: fn_validar_contrato_pago(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_validar_contrato_pago() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
v_estado VARCHAR(20);
BEGIN
    SELECT estado INTO v_estado FROM contrato WHERE id_contrato = NEW.id_contrato;
    IF v_estado = 'cancelado' THEN
        RAISE EXCEPTION 'No se pueden registrar pagos para un contrato cancelado.';
    END IF;
    RETURN NEW;
END;
$$;


--
-- TOC entry 445 (class 1255 OID 17510)
-- Name: fn_validar_contrato_propio(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_validar_contrato_propio() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
v_usuario_freelancer INT;
v_usuario_cliente INT;
BEGIN
    SELECT id_usuario INTO v_usuario_freelancer FROM freelancer WHERE id_freelancer = NEW.id_freelancer;
    SELECT cl.id_usuario INTO v_usuario_cliente
    FROM proyecto pr JOIN cliente cl ON pr.id_cliente = cl.id_cliente
    WHERE pr.id_proyecto = NEW.id_proyecto;

    IF v_usuario_freelancer = v_usuario_cliente THEN
        RAISE EXCEPTION 'Un usuario no puede contratarse a si mismo.';
    END IF;
    RETURN NEW;
END;
$$;


--
-- TOC entry 446 (class 1255 OID 17511)
-- Name: fn_validar_estado_proyecto(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_validar_estado_proyecto() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
v_estado VARCHAR(20);
BEGIN
    SELECT estado INTO v_estado FROM proyecto WHERE id_proyecto = NEW.id_proyecto;
    IF v_estado <> 'abierto' THEN
        RAISE EXCEPTION 'No se puede crear un contrato porque el proyecto no esta abierto.';
    END IF;
    RETURN NEW;
END;
$$;


--
-- TOC entry 447 (class 1255 OID 17512)
-- Name: fn_validar_formato_correo(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_validar_formato_correo() RETURNS trigger
    LANGUAGE plpgsql
    AS $_$
BEGIN
    IF NEW.correo !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
        RAISE EXCEPTION 'El formato del correo electronico no es valido: %', NEW.correo;
    END IF;
    RETURN NEW;
END;
$_$;


--
-- TOC entry 448 (class 1255 OID 17513)
-- Name: fn_validar_mensaje_contrato(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_validar_mensaje_contrato() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
v_existe INTEGER;
BEGIN
    SELECT COUNT(*) INTO v_existe
    FROM contrato c
    JOIN proyecto p ON c.id_proyecto = p.id_proyecto
    JOIN cliente cl ON p.id_cliente = cl.id_cliente
    JOIN freelancer f ON c.id_freelancer = f.id_freelancer
    WHERE c.estado = 'activo'
    AND (
        (cl.id_usuario = NEW.remitente AND f.id_usuario = NEW.destinatario)
        OR (cl.id_usuario = NEW.destinatario AND f.id_usuario = NEW.remitente)
    );

    IF v_existe = 0 THEN
        RAISE EXCEPTION 'Solo pueden intercambiar mensajes usuarios con un contrato activo.';
    END IF;
    RETURN NEW;
END;
$$;


--
-- TOC entry 449 (class 1255 OID 17514)
-- Name: fn_validar_modificacion_proyecto(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_validar_modificacion_proyecto() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF OLD.estado <> 'abierto' AND (
        NEW.titulo IS DISTINCT FROM OLD.titulo OR
        NEW.descripcion IS DISTINCT FROM OLD.descripcion OR
        NEW.presupuesto IS DISTINCT FROM OLD.presupuesto OR
        NEW.id_categoria IS DISTINCT FROM OLD.id_categoria OR
        NEW.id_cliente IS DISTINCT FROM OLD.id_cliente
    ) THEN
        RAISE EXCEPTION 'No se puede modificar un proyecto que ya no está en estado abierto (estado actual: %).', OLD.estado;
    END IF;
    RETURN NEW;
END;
$$;


--
-- TOC entry 450 (class 1255 OID 17515)
-- Name: fn_validar_pago_contrato(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_validar_pago_contrato() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_presupuesto DECIMAL(10,2);
BEGIN
    -- Obtener el presupuesto del proyecto asociado al contrato
    SELECT p.presupuesto INTO v_presupuesto
    FROM contrato c JOIN proyecto p ON c.id_proyecto = p.id_proyecto
    WHERE c.id_contrato = NEW.id_contrato;

    -- Como actualmente es un pago único, solo validamos que este monto no supere el presupuesto
    IF NEW.monto > v_presupuesto THEN
        RAISE EXCEPTION 'El monto del pago supera el presupuesto disponible del proyecto.';
    END IF;
    
    RETURN NEW;
END;
$$;


--
-- TOC entry 451 (class 1255 OID 17516)
-- Name: fn_validar_propuesta_activa(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_validar_propuesta_activa() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
v_existe INTEGER;
BEGIN
    SELECT COUNT(*) INTO v_existe
    FROM propuesta
    WHERE id_proyecto = NEW.id_proyecto
    AND id_freelancer = NEW.id_freelancer
    AND estado IN ('pendiente', 'aceptada');

    IF v_existe > 0 THEN
        RAISE EXCEPTION 'Ya existe una propuesta activa para este proyecto.';
    END IF;
    RETURN NEW;
END;
$$;


--
-- TOC entry 452 (class 1255 OID 17517)
-- Name: fn_validar_propuesta_propio_proyecto(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_validar_propuesta_propio_proyecto() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
v_usuario_freelancer INT;
v_usuario_cliente INT;
BEGIN
    SELECT id_usuario INTO v_usuario_freelancer FROM freelancer WHERE id_freelancer = NEW.id_freelancer;
    SELECT cl.id_usuario INTO v_usuario_cliente
    FROM proyecto pr JOIN cliente cl ON pr.id_cliente = cl.id_cliente
    WHERE pr.id_proyecto = NEW.id_proyecto;

    IF v_usuario_freelancer = v_usuario_cliente THEN
        RAISE EXCEPTION 'Un freelancer no puede enviar una propuesta a su propio proyecto.';
    END IF;
    RETURN NEW;
END;
$$;


--
-- TOC entry 414 (class 1255 OID 17478)
-- Name: rls_auto_enable(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.rls_auto_enable() RETURNS event_trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog'
    AS $$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        EXECUTE format('alter table if exists %s enable row level security', cmd.object_identity);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 274 (class 1259 OID 17518)
-- Name: auditoria; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.auditoria (
    id_auditoria integer NOT NULL,
    tabla character varying(50) NOT NULL,
    operacion character varying(10) NOT NULL,
    id_registro integer,
    datos_anteriores jsonb,
    datos_nuevos jsonb,
    fecha timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    usuario_db character varying(100) DEFAULT CURRENT_USER
);


--
-- TOC entry 275 (class 1259 OID 17525)
-- Name: auditoria_id_auditoria_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.auditoria_id_auditoria_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4031 (class 0 OID 0)
-- Dependencies: 275
-- Name: auditoria_id_auditoria_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.auditoria_id_auditoria_seq OWNED BY public.auditoria.id_auditoria;


--
-- TOC entry 276 (class 1259 OID 17526)
-- Name: calificacion; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.calificacion (
    id_calificacion integer NOT NULL,
    id_contrato integer NOT NULL,
    id_calificador integer NOT NULL,
    id_calificado integer NOT NULL,
    puntuacion integer NOT NULL,
    comentario text,
    fecha timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_calificacion_distintos CHECK ((id_calificador <> id_calificado)),
    CONSTRAINT chk_calificacion_puntuacion CHECK (((puntuacion >= 1) AND (puntuacion <= 5)))
);


--
-- TOC entry 277 (class 1259 OID 17534)
-- Name: calificacion_id_calificacion_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.calificacion_id_calificacion_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4032 (class 0 OID 0)
-- Dependencies: 277
-- Name: calificacion_id_calificacion_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.calificacion_id_calificacion_seq OWNED BY public.calificacion.id_calificacion;


--
-- TOC entry 278 (class 1259 OID 17535)
-- Name: categoria; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.categoria (
    id_categoria integer NOT NULL,
    nombre_categoria character varying(100) NOT NULL,
    CONSTRAINT chk_categoria_nombre CHECK ((length(TRIM(BOTH FROM nombre_categoria)) > 0))
);


--
-- TOC entry 279 (class 1259 OID 17539)
-- Name: categoria_id_categoria_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.categoria_id_categoria_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4033 (class 0 OID 0)
-- Dependencies: 279
-- Name: categoria_id_categoria_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.categoria_id_categoria_seq OWNED BY public.categoria.id_categoria;


--
-- TOC entry 280 (class 1259 OID 17540)
-- Name: cliente; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cliente (
    id_cliente integer NOT NULL,
    id_usuario integer NOT NULL,
    empresa character varying(30),
    direccion character varying(100)
);


--
-- TOC entry 281 (class 1259 OID 17543)
-- Name: cliente_id_cliente_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.cliente_id_cliente_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4034 (class 0 OID 0)
-- Dependencies: 281
-- Name: cliente_id_cliente_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.cliente_id_cliente_seq OWNED BY public.cliente.id_cliente;


--
-- TOC entry 307 (class 1259 OID 41905)
-- Name: configuracion; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.configuracion (
    id_configuracion integer NOT NULL,
    clave character varying(50) NOT NULL,
    valor numeric(6,4) NOT NULL,
    descripcion character varying(150) NOT NULL,
    fecha_actualizacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_configuracion_valor CHECK (((valor >= (0)::numeric) AND (valor <= (1)::numeric)))
);


--
-- TOC entry 306 (class 1259 OID 41904)
-- Name: configuracion_id_configuracion_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.configuracion_id_configuracion_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4035 (class 0 OID 0)
-- Dependencies: 306
-- Name: configuracion_id_configuracion_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.configuracion_id_configuracion_seq OWNED BY public.configuracion.id_configuracion;


--
-- TOC entry 282 (class 1259 OID 17544)
-- Name: contrato; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contrato (
    id_contrato integer NOT NULL,
    id_proyecto integer NOT NULL,
    id_freelancer integer NOT NULL,
    fecha_inicio date NOT NULL,
    fecha_fin date,
    estado character varying(20) DEFAULT 'activo'::character varying NOT NULL,
    CONSTRAINT chk_contrato_estado CHECK (((estado)::text = ANY (ARRAY[('activo'::character varying)::text, ('completado'::character varying)::text, ('cancelado'::character varying)::text]))),
    CONSTRAINT chk_contrato_fechas CHECK (((fecha_fin IS NULL) OR (fecha_fin >= fecha_inicio)))
);


--
-- TOC entry 283 (class 1259 OID 17550)
-- Name: contrato_id_contrato_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.contrato_id_contrato_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4036 (class 0 OID 0)
-- Dependencies: 283
-- Name: contrato_id_contrato_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.contrato_id_contrato_seq OWNED BY public.contrato.id_contrato;


--
-- TOC entry 284 (class 1259 OID 17551)
-- Name: freelancer; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.freelancer (
    id_freelancer integer NOT NULL,
    id_usuario integer NOT NULL,
    id_profesion integer NOT NULL,
    descripcion text NOT NULL,
    experiencia integer NOT NULL,
    CONSTRAINT chk_freelancer_descripcion CHECK ((length(TRIM(BOTH FROM descripcion)) > 0)),
    CONSTRAINT chk_freelancer_experiencia CHECK (((experiencia >= 0) AND (experiencia <= 60)))
);


--
-- TOC entry 285 (class 1259 OID 17558)
-- Name: freelancer_id_freelancer_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.freelancer_id_freelancer_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4037 (class 0 OID 0)
-- Dependencies: 285
-- Name: freelancer_id_freelancer_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.freelancer_id_freelancer_seq OWNED BY public.freelancer.id_freelancer;


--
-- TOC entry 286 (class 1259 OID 17559)
-- Name: mensaje; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.mensaje (
    id_mensaje integer NOT NULL,
    remitente integer NOT NULL,
    destinatario integer NOT NULL,
    contenido text NOT NULL,
    fecha_envio timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    leido boolean DEFAULT false NOT NULL,
    CONSTRAINT chk_mensaje_contenido CHECK ((length(TRIM(BOTH FROM contenido)) > 0)),
    CONSTRAINT chk_mensaje_usuarios CHECK ((remitente <> destinatario))
);


--
-- TOC entry 287 (class 1259 OID 17568)
-- Name: mensaje_id_mensaje_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.mensaje_id_mensaje_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4038 (class 0 OID 0)
-- Dependencies: 287
-- Name: mensaje_id_mensaje_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.mensaje_id_mensaje_seq OWNED BY public.mensaje.id_mensaje;


--
-- TOC entry 288 (class 1259 OID 17569)
-- Name: metodo_pago; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.metodo_pago (
    id_metodo_pago integer NOT NULL,
    nombre character varying(50) NOT NULL,
    descripcion character varying(100) NOT NULL,
    CONSTRAINT chk_metodo_pago_descripcion CHECK ((length(TRIM(BOTH FROM descripcion)) > 0)),
    CONSTRAINT chk_metodo_pago_nombre CHECK ((length(TRIM(BOTH FROM nombre)) > 0))
);


--
-- TOC entry 289 (class 1259 OID 17574)
-- Name: metodo_pago_id_metodo_pago_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.metodo_pago_id_metodo_pago_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4039 (class 0 OID 0)
-- Dependencies: 289
-- Name: metodo_pago_id_metodo_pago_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.metodo_pago_id_metodo_pago_seq OWNED BY public.metodo_pago.id_metodo_pago;


--
-- TOC entry 290 (class 1259 OID 17575)
-- Name: pago; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pago (
    id_pago integer NOT NULL,
    id_contrato integer NOT NULL,
    id_metodo_pago integer NOT NULL,
    monto numeric(10,2) NOT NULL,
    comision numeric(10,2) DEFAULT 0 NOT NULL,
    fecha_solicitud timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    fecha_pago timestamp without time zone,
    estado character varying(20) DEFAULT 'pendiente'::character varying NOT NULL,
    tarifa_iva numeric(5,4) DEFAULT 0 NOT NULL,
    iva numeric(10,2) DEFAULT 0 NOT NULL,
    CONSTRAINT chk_pago_comision CHECK (((comision >= (0)::numeric) AND (comision <= monto))),
    CONSTRAINT chk_pago_estado CHECK (((estado)::text = ANY (ARRAY[('pendiente'::character varying)::text, ('pagado'::character varying)::text]))),
    CONSTRAINT chk_pago_fecha_pago CHECK (((((estado)::text = 'pagado'::text) AND (fecha_pago IS NOT NULL)) OR (((estado)::text = 'pendiente'::text) AND (fecha_pago IS NULL)))),
    CONSTRAINT chk_pago_iva CHECK (((iva >= (0)::numeric) AND (tarifa_iva >= (0)::numeric) AND (tarifa_iva <= (1)::numeric))),
    CONSTRAINT chk_pago_monto CHECK ((monto > (0)::numeric))
);


--
-- TOC entry 291 (class 1259 OID 17585)
-- Name: pago_id_pago_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.pago_id_pago_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4040 (class 0 OID 0)
-- Dependencies: 291
-- Name: pago_id_pago_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.pago_id_pago_seq OWNED BY public.pago.id_pago;


--
-- TOC entry 292 (class 1259 OID 17586)
-- Name: profesion; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profesion (
    id_profesion integer NOT NULL,
    nombre character varying(30) NOT NULL,
    descripcion character varying(100) NOT NULL,
    CONSTRAINT chk_profesion_descripcion CHECK ((length(TRIM(BOTH FROM descripcion)) > 0)),
    CONSTRAINT chk_profesion_nombre CHECK ((length(TRIM(BOTH FROM nombre)) > 0))
);


--
-- TOC entry 293 (class 1259 OID 17591)
-- Name: profesion_id_profesion_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.profesion_id_profesion_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4041 (class 0 OID 0)
-- Dependencies: 293
-- Name: profesion_id_profesion_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.profesion_id_profesion_seq OWNED BY public.profesion.id_profesion;


--
-- TOC entry 294 (class 1259 OID 17592)
-- Name: propuesta; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.propuesta (
    id_propuesta integer NOT NULL,
    id_proyecto integer NOT NULL,
    id_freelancer integer NOT NULL,
    mensaje text NOT NULL,
    monto_propuesto numeric(10,2) NOT NULL,
    fecha_propuesta timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    estado character varying(20) DEFAULT 'pendiente'::character varying NOT NULL,
    CONSTRAINT chk_propuesta_estado CHECK (((estado)::text = ANY (ARRAY[('pendiente'::character varying)::text, ('aceptada'::character varying)::text, ('rechazada'::character varying)::text]))),
    CONSTRAINT chk_propuesta_mensaje CHECK ((length(TRIM(BOTH FROM mensaje)) > 0)),
    CONSTRAINT chk_propuesta_monto CHECK ((monto_propuesto > (0)::numeric))
);


--
-- TOC entry 295 (class 1259 OID 17602)
-- Name: propuesta_id_propuesta_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.propuesta_id_propuesta_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4042 (class 0 OID 0)
-- Dependencies: 295
-- Name: propuesta_id_propuesta_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.propuesta_id_propuesta_seq OWNED BY public.propuesta.id_propuesta;


--
-- TOC entry 296 (class 1259 OID 17603)
-- Name: proyecto; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.proyecto (
    id_proyecto integer NOT NULL,
    id_cliente integer NOT NULL,
    id_categoria integer NOT NULL,
    titulo character varying(150) NOT NULL,
    descripcion text NOT NULL,
    presupuesto numeric(10,2) NOT NULL,
    estado character varying(20) NOT NULL,
    fecha_publicacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    fecha_entrega date,
    CONSTRAINT chk_proyecto_descripcion CHECK ((length(TRIM(BOTH FROM descripcion)) > 0)),
    CONSTRAINT chk_proyecto_estado CHECK (((estado)::text = ANY (ARRAY[('abierto'::character varying)::text, ('ejecucion'::character varying)::text, ('finalizado'::character varying)::text, ('cancelado'::character varying)::text]))),
    CONSTRAINT chk_proyecto_fecha_entrega CHECK (((fecha_entrega IS NULL) OR (fecha_entrega > (fecha_publicacion)::date))),
    CONSTRAINT chk_proyecto_presupuesto CHECK ((presupuesto > (0)::numeric)),
    CONSTRAINT chk_proyecto_titulo CHECK ((length(TRIM(BOTH FROM titulo)) > 0))
);


--
-- TOC entry 297 (class 1259 OID 17614)
-- Name: proyecto_id_proyecto_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.proyecto_id_proyecto_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4043 (class 0 OID 0)
-- Dependencies: 297
-- Name: proyecto_id_proyecto_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.proyecto_id_proyecto_seq OWNED BY public.proyecto.id_proyecto;


--
-- TOC entry 305 (class 1259 OID 25603)
-- Name: token_2fa; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.token_2fa (
    id_token integer NOT NULL,
    id_usuario integer NOT NULL,
    token_hash character varying(64) NOT NULL,
    fecha_expiracion timestamp without time zone NOT NULL,
    usado boolean DEFAULT false NOT NULL,
    fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- TOC entry 304 (class 1259 OID 25602)
-- Name: token_2fa_id_token_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.token_2fa_id_token_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4044 (class 0 OID 0)
-- Dependencies: 304
-- Name: token_2fa_id_token_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.token_2fa_id_token_seq OWNED BY public.token_2fa.id_token;


--
-- TOC entry 298 (class 1259 OID 17615)
-- Name: usuario; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.usuario (
    id_usuario integer NOT NULL,
    nombre character varying(100) NOT NULL,
    correo character varying(100) NOT NULL,
    contrasena character varying(255) NOT NULL,
    telefono character varying(20),
    fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    rol character varying(20) NOT NULL,
    estado character varying(20) DEFAULT 'activo'::character varying NOT NULL,
    CONSTRAINT chk_usuario_correo CHECK ((length(TRIM(BOTH FROM correo)) > 0)),
    CONSTRAINT chk_usuario_estado CHECK (((estado)::text = ANY (ARRAY[('activo'::character varying)::text, ('inactivo'::character varying)::text]))),
    CONSTRAINT chk_usuario_nombre CHECK ((length(TRIM(BOTH FROM nombre)) > 0)),
    CONSTRAINT chk_usuario_rol CHECK (((rol)::text = ANY (ARRAY[('cliente'::character varying)::text, ('freelancer'::character varying)::text, ('administrador'::character varying)::text])))
);


--
-- TOC entry 299 (class 1259 OID 17626)
-- Name: usuario_id_usuario_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.usuario_id_usuario_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4045 (class 0 OID 0)
-- Dependencies: 299
-- Name: usuario_id_usuario_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.usuario_id_usuario_seq OWNED BY public.usuario.id_usuario;


--
-- TOC entry 3687 (class 2604 OID 17627)
-- Name: auditoria id_auditoria; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auditoria ALTER COLUMN id_auditoria SET DEFAULT nextval('public.auditoria_id_auditoria_seq'::regclass);


--
-- TOC entry 3690 (class 2604 OID 17628)
-- Name: calificacion id_calificacion; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.calificacion ALTER COLUMN id_calificacion SET DEFAULT nextval('public.calificacion_id_calificacion_seq'::regclass);


--
-- TOC entry 3692 (class 2604 OID 17629)
-- Name: categoria id_categoria; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categoria ALTER COLUMN id_categoria SET DEFAULT nextval('public.categoria_id_categoria_seq'::regclass);


--
-- TOC entry 3693 (class 2604 OID 17630)
-- Name: cliente id_cliente; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cliente ALTER COLUMN id_cliente SET DEFAULT nextval('public.cliente_id_cliente_seq'::regclass);


--
-- TOC entry 3719 (class 2604 OID 41908)
-- Name: configuracion id_configuracion; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.configuracion ALTER COLUMN id_configuracion SET DEFAULT nextval('public.configuracion_id_configuracion_seq'::regclass);


--
-- TOC entry 3694 (class 2604 OID 17631)
-- Name: contrato id_contrato; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contrato ALTER COLUMN id_contrato SET DEFAULT nextval('public.contrato_id_contrato_seq'::regclass);


--
-- TOC entry 3696 (class 2604 OID 17632)
-- Name: freelancer id_freelancer; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.freelancer ALTER COLUMN id_freelancer SET DEFAULT nextval('public.freelancer_id_freelancer_seq'::regclass);


--
-- TOC entry 3697 (class 2604 OID 17633)
-- Name: mensaje id_mensaje; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mensaje ALTER COLUMN id_mensaje SET DEFAULT nextval('public.mensaje_id_mensaje_seq'::regclass);


--
-- TOC entry 3700 (class 2604 OID 17634)
-- Name: metodo_pago id_metodo_pago; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.metodo_pago ALTER COLUMN id_metodo_pago SET DEFAULT nextval('public.metodo_pago_id_metodo_pago_seq'::regclass);


--
-- TOC entry 3701 (class 2604 OID 17635)
-- Name: pago id_pago; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pago ALTER COLUMN id_pago SET DEFAULT nextval('public.pago_id_pago_seq'::regclass);


--
-- TOC entry 3707 (class 2604 OID 17636)
-- Name: profesion id_profesion; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profesion ALTER COLUMN id_profesion SET DEFAULT nextval('public.profesion_id_profesion_seq'::regclass);


--
-- TOC entry 3708 (class 2604 OID 17637)
-- Name: propuesta id_propuesta; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.propuesta ALTER COLUMN id_propuesta SET DEFAULT nextval('public.propuesta_id_propuesta_seq'::regclass);


--
-- TOC entry 3711 (class 2604 OID 17638)
-- Name: proyecto id_proyecto; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.proyecto ALTER COLUMN id_proyecto SET DEFAULT nextval('public.proyecto_id_proyecto_seq'::regclass);


--
-- TOC entry 3716 (class 2604 OID 25606)
-- Name: token_2fa id_token; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.token_2fa ALTER COLUMN id_token SET DEFAULT nextval('public.token_2fa_id_token_seq'::regclass);


--
-- TOC entry 3713 (class 2604 OID 17639)
-- Name: usuario id_usuario; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuario ALTER COLUMN id_usuario SET DEFAULT nextval('public.usuario_id_usuario_seq'::regclass);


--
-- TOC entry 3753 (class 2606 OID 17641)
-- Name: auditoria auditoria_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auditoria
    ADD CONSTRAINT auditoria_pkey PRIMARY KEY (id_auditoria);


--
-- TOC entry 3755 (class 2606 OID 17643)
-- Name: calificacion pk_calificacion; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.calificacion
    ADD CONSTRAINT pk_calificacion PRIMARY KEY (id_calificacion);


--
-- TOC entry 3759 (class 2606 OID 17645)
-- Name: categoria pk_categoria; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categoria
    ADD CONSTRAINT pk_categoria PRIMARY KEY (id_categoria);


--
-- TOC entry 3763 (class 2606 OID 17647)
-- Name: cliente pk_cliente; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cliente
    ADD CONSTRAINT pk_cliente PRIMARY KEY (id_cliente);


--
-- TOC entry 3803 (class 2606 OID 41912)
-- Name: configuracion pk_configuracion; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.configuracion
    ADD CONSTRAINT pk_configuracion PRIMARY KEY (id_configuracion);


--
-- TOC entry 3767 (class 2606 OID 17649)
-- Name: contrato pk_contrato; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contrato
    ADD CONSTRAINT pk_contrato PRIMARY KEY (id_contrato);


--
-- TOC entry 3771 (class 2606 OID 17651)
-- Name: freelancer pk_freelancer; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.freelancer
    ADD CONSTRAINT pk_freelancer PRIMARY KEY (id_freelancer);


--
-- TOC entry 3775 (class 2606 OID 17653)
-- Name: mensaje pk_mensaje; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mensaje
    ADD CONSTRAINT pk_mensaje PRIMARY KEY (id_mensaje);


--
-- TOC entry 3777 (class 2606 OID 17655)
-- Name: metodo_pago pk_metodo_pago; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.metodo_pago
    ADD CONSTRAINT pk_metodo_pago PRIMARY KEY (id_metodo_pago);


--
-- TOC entry 3781 (class 2606 OID 17657)
-- Name: pago pk_pago; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pago
    ADD CONSTRAINT pk_pago PRIMARY KEY (id_pago);


--
-- TOC entry 3785 (class 2606 OID 17659)
-- Name: profesion pk_profesion; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profesion
    ADD CONSTRAINT pk_profesion PRIMARY KEY (id_profesion);


--
-- TOC entry 3789 (class 2606 OID 17661)
-- Name: propuesta pk_propuesta; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.propuesta
    ADD CONSTRAINT pk_propuesta PRIMARY KEY (id_propuesta);


--
-- TOC entry 3793 (class 2606 OID 17663)
-- Name: proyecto pk_proyecto; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.proyecto
    ADD CONSTRAINT pk_proyecto PRIMARY KEY (id_proyecto);


--
-- TOC entry 3799 (class 2606 OID 25610)
-- Name: token_2fa pk_token_2fa; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.token_2fa
    ADD CONSTRAINT pk_token_2fa PRIMARY KEY (id_token);


--
-- TOC entry 3795 (class 2606 OID 17665)
-- Name: usuario pk_usuario; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT pk_usuario PRIMARY KEY (id_usuario);


--
-- TOC entry 3757 (class 2606 OID 17667)
-- Name: calificacion uq_calificacion; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.calificacion
    ADD CONSTRAINT uq_calificacion UNIQUE (id_contrato, id_calificador);


--
-- TOC entry 3761 (class 2606 OID 17669)
-- Name: categoria uq_categoria_nombre; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categoria
    ADD CONSTRAINT uq_categoria_nombre UNIQUE (nombre_categoria);


--
-- TOC entry 3765 (class 2606 OID 17671)
-- Name: cliente uq_cliente_usuario; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cliente
    ADD CONSTRAINT uq_cliente_usuario UNIQUE (id_usuario);


--
-- TOC entry 3805 (class 2606 OID 41914)
-- Name: configuracion uq_configuracion_clave; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.configuracion
    ADD CONSTRAINT uq_configuracion_clave UNIQUE (clave);


--
-- TOC entry 3769 (class 2606 OID 17673)
-- Name: contrato uq_contrato_proyecto; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contrato
    ADD CONSTRAINT uq_contrato_proyecto UNIQUE (id_proyecto);


--
-- TOC entry 3773 (class 2606 OID 17675)
-- Name: freelancer uq_freelancer_usuario; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.freelancer
    ADD CONSTRAINT uq_freelancer_usuario UNIQUE (id_usuario);


--
-- TOC entry 3779 (class 2606 OID 17677)
-- Name: metodo_pago uq_metodo_pago_nombre; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.metodo_pago
    ADD CONSTRAINT uq_metodo_pago_nombre UNIQUE (nombre);


--
-- TOC entry 3783 (class 2606 OID 17679)
-- Name: pago uq_pago_contrato; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pago
    ADD CONSTRAINT uq_pago_contrato UNIQUE (id_contrato);


--
-- TOC entry 3787 (class 2606 OID 17681)
-- Name: profesion uq_profesion_nombre; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profesion
    ADD CONSTRAINT uq_profesion_nombre UNIQUE (nombre);


--
-- TOC entry 3791 (class 2606 OID 17683)
-- Name: propuesta uq_propuesta_proyecto_freelancer; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.propuesta
    ADD CONSTRAINT uq_propuesta_proyecto_freelancer UNIQUE (id_proyecto, id_freelancer);


--
-- TOC entry 3801 (class 2606 OID 25612)
-- Name: token_2fa uq_token_2fa_hash; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.token_2fa
    ADD CONSTRAINT uq_token_2fa_hash UNIQUE (token_hash);


--
-- TOC entry 3797 (class 2606 OID 17685)
-- Name: usuario uq_usuario_correo; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT uq_usuario_correo UNIQUE (correo);


--
-- TOC entry 3828 (class 2620 OID 17686)
-- Name: contrato trg_aceptar_propuesta; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_aceptar_propuesta AFTER INSERT ON public.contrato FOR EACH ROW EXECUTE FUNCTION public.fn_aceptar_propuesta();


--
-- TOC entry 3860 (class 2620 OID 41918)
-- Name: configuracion trg_auditoria_configuracion; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_auditoria_configuracion AFTER UPDATE ON public.configuracion FOR EACH ROW EXECUTE FUNCTION public.fn_auditoria('id_configuracion');


--
-- TOC entry 3829 (class 2620 OID 17687)
-- Name: contrato trg_auditoria_contrato; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_auditoria_contrato AFTER INSERT OR DELETE OR UPDATE ON public.contrato FOR EACH ROW EXECUTE FUNCTION public.fn_auditoria('id_contrato');


--
-- TOC entry 3844 (class 2620 OID 17688)
-- Name: pago trg_auditoria_pago; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_auditoria_pago AFTER INSERT OR DELETE OR UPDATE ON public.pago FOR EACH ROW EXECUTE FUNCTION public.fn_auditoria('id_pago');


--
-- TOC entry 3855 (class 2620 OID 17689)
-- Name: usuario trg_auditoria_usuario; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_auditoria_usuario AFTER DELETE OR UPDATE ON public.usuario FOR EACH ROW EXECUTE FUNCTION public.fn_auditoria('id_usuario');


--
-- TOC entry 3845 (class 2620 OID 17690)
-- Name: pago trg_calcular_comision; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_calcular_comision BEFORE INSERT ON public.pago FOR EACH ROW EXECUTE FUNCTION public.fn_calcular_comision();


--
-- TOC entry 3823 (class 2620 OID 17691)
-- Name: calificacion trg_calificacion_bloquear_delete; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_calificacion_bloquear_delete BEFORE DELETE ON public.calificacion FOR EACH ROW EXECUTE FUNCTION public.fn_calificacion_bloquear_delete();


--
-- TOC entry 3824 (class 2620 OID 17692)
-- Name: calificacion trg_calificacion_bloquear_edicion; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_calificacion_bloquear_edicion BEFORE UPDATE ON public.calificacion FOR EACH ROW EXECUTE FUNCTION public.fn_calificacion_bloquear_edicion();


--
-- TOC entry 3830 (class 2620 OID 17693)
-- Name: contrato trg_cerrar_propuestas; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_cerrar_propuestas AFTER INSERT ON public.contrato FOR EACH ROW EXECUTE FUNCTION public.fn_cerrar_propuestas();


--
-- TOC entry 3826 (class 2620 OID 17694)
-- Name: cliente trg_cliente_bloquear_cambio_usuario; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_cliente_bloquear_cambio_usuario BEFORE UPDATE ON public.cliente FOR EACH ROW EXECUTE FUNCTION public.fn_cliente_bloquear_cambio_usuario();


--
-- TOC entry 3827 (class 2620 OID 17695)
-- Name: cliente trg_cliente_validar_usuario; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_cliente_validar_usuario BEFORE INSERT ON public.cliente FOR EACH ROW EXECUTE FUNCTION public.fn_cliente_validar_usuario();


--
-- TOC entry 3831 (class 2620 OID 17696)
-- Name: contrato trg_contrato_bloquear_delete_fisico; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_contrato_bloquear_delete_fisico BEFORE DELETE ON public.contrato FOR EACH ROW EXECUTE FUNCTION public.fn_contrato_bloquear_delete_fisico();


--
-- TOC entry 3832 (class 2620 OID 17697)
-- Name: contrato trg_contrato_bloquear_edicion_campos; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_contrato_bloquear_edicion_campos BEFORE UPDATE ON public.contrato FOR EACH ROW EXECUTE FUNCTION public.fn_contrato_bloquear_edicion_campos();


--
-- TOC entry 3833 (class 2620 OID 17698)
-- Name: contrato trg_contrato_reabrir_proyecto; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_contrato_reabrir_proyecto AFTER UPDATE OF estado ON public.contrato FOR EACH ROW EXECUTE FUNCTION public.fn_contrato_reabrir_proyecto();


--
-- TOC entry 3839 (class 2620 OID 17699)
-- Name: freelancer trg_freelancer_bloquear_cambio_usuario; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_freelancer_bloquear_cambio_usuario BEFORE UPDATE ON public.freelancer FOR EACH ROW EXECUTE FUNCTION public.fn_freelancer_bloquear_cambio_usuario();


--
-- TOC entry 3840 (class 2620 OID 17700)
-- Name: freelancer trg_freelancer_validar_usuario; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_freelancer_validar_usuario BEFORE INSERT ON public.freelancer FOR EACH ROW EXECUTE FUNCTION public.fn_freelancer_validar_usuario();


--
-- TOC entry 3856 (class 2620 OID 17701)
-- Name: usuario trg_mayusculas_usuario; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_mayusculas_usuario BEFORE INSERT OR UPDATE ON public.usuario FOR EACH ROW EXECUTE FUNCTION public.fn_mayusculas_usuario();


--
-- TOC entry 3841 (class 2620 OID 17702)
-- Name: mensaje trg_mensaje_bloquear_delete_fisico; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_mensaje_bloquear_delete_fisico BEFORE DELETE ON public.mensaje FOR EACH ROW EXECUTE FUNCTION public.fn_mensaje_bloquear_delete_fisico();


--
-- TOC entry 3842 (class 2620 OID 17703)
-- Name: mensaje trg_mensaje_bloquear_edicion; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_mensaje_bloquear_edicion BEFORE UPDATE ON public.mensaje FOR EACH ROW EXECUTE FUNCTION public.fn_mensaje_bloquear_edicion();


--
-- TOC entry 3848 (class 2620 OID 17704)
-- Name: propuesta trg_no_propuesta_proyecto_cerrado; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_no_propuesta_proyecto_cerrado BEFORE INSERT ON public.propuesta FOR EACH ROW EXECUTE FUNCTION public.fn_no_propuesta_proyecto_cerrado();


--
-- TOC entry 3849 (class 2620 OID 17705)
-- Name: propuesta trg_propuesta_bloquear_delete; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_propuesta_bloquear_delete BEFORE DELETE ON public.propuesta FOR EACH ROW EXECUTE FUNCTION public.fn_propuesta_bloquear_delete();


--
-- TOC entry 3852 (class 2620 OID 17706)
-- Name: proyecto trg_proyecto_bloquear_delete_fisico; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_proyecto_bloquear_delete_fisico BEFORE DELETE ON public.proyecto FOR EACH ROW EXECUTE FUNCTION public.fn_proyecto_bloquear_delete_fisico();


--
-- TOC entry 3834 (class 2620 OID 17707)
-- Name: contrato trg_proyecto_en_progreso; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_proyecto_en_progreso AFTER INSERT ON public.contrato FOR EACH ROW EXECUTE FUNCTION public.fn_proyecto_en_progreso();


--
-- TOC entry 3835 (class 2620 OID 17708)
-- Name: contrato trg_proyecto_finalizado; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_proyecto_finalizado AFTER UPDATE OF estado ON public.contrato FOR EACH ROW EXECUTE FUNCTION public.fn_proyecto_finalizado();


--
-- TOC entry 3853 (class 2620 OID 17709)
-- Name: proyecto trg_proyecto_validar_cliente; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_proyecto_validar_cliente BEFORE INSERT ON public.proyecto FOR EACH ROW EXECUTE FUNCTION public.fn_proyecto_validar_cliente();


--
-- TOC entry 3857 (class 2620 OID 17710)
-- Name: usuario trg_usuario_bloquear_cambio_rol; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_usuario_bloquear_cambio_rol BEFORE UPDATE ON public.usuario FOR EACH ROW EXECUTE FUNCTION public.fn_usuario_bloquear_cambio_rol();


--
-- TOC entry 3858 (class 2620 OID 17711)
-- Name: usuario trg_usuario_bloquear_delete_fisico; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_usuario_bloquear_delete_fisico BEFORE DELETE ON public.usuario FOR EACH ROW EXECUTE FUNCTION public.fn_usuario_bloquear_delete_fisico();


--
-- TOC entry 3825 (class 2620 OID 17712)
-- Name: calificacion trg_validar_calificacion; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_validar_calificacion BEFORE INSERT ON public.calificacion FOR EACH ROW EXECUTE FUNCTION public.fn_validar_calificacion();


--
-- TOC entry 3836 (class 2620 OID 17713)
-- Name: contrato trg_validar_cancelacion_contrato; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_validar_cancelacion_contrato BEFORE UPDATE OF estado ON public.contrato FOR EACH ROW EXECUTE FUNCTION public.fn_validar_cancelacion_contrato();


--
-- TOC entry 3846 (class 2620 OID 17714)
-- Name: pago trg_validar_contrato_pago; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_validar_contrato_pago BEFORE INSERT ON public.pago FOR EACH ROW EXECUTE FUNCTION public.fn_validar_contrato_pago();


--
-- TOC entry 3837 (class 2620 OID 17715)
-- Name: contrato trg_validar_contrato_propio; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_validar_contrato_propio BEFORE INSERT ON public.contrato FOR EACH ROW EXECUTE FUNCTION public.fn_validar_contrato_propio();


--
-- TOC entry 3838 (class 2620 OID 17716)
-- Name: contrato trg_validar_estado_proyecto; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_validar_estado_proyecto BEFORE INSERT ON public.contrato FOR EACH ROW EXECUTE FUNCTION public.fn_validar_estado_proyecto();


--
-- TOC entry 3859 (class 2620 OID 17717)
-- Name: usuario trg_validar_formato_correo; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_validar_formato_correo BEFORE INSERT OR UPDATE ON public.usuario FOR EACH ROW EXECUTE FUNCTION public.fn_validar_formato_correo();


--
-- TOC entry 3843 (class 2620 OID 17718)
-- Name: mensaje trg_validar_mensaje_contrato; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_validar_mensaje_contrato BEFORE INSERT ON public.mensaje FOR EACH ROW EXECUTE FUNCTION public.fn_validar_mensaje_contrato();


--
-- TOC entry 3854 (class 2620 OID 17719)
-- Name: proyecto trg_validar_modificacion_proyecto; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_validar_modificacion_proyecto BEFORE UPDATE ON public.proyecto FOR EACH ROW EXECUTE FUNCTION public.fn_validar_modificacion_proyecto();


--
-- TOC entry 3847 (class 2620 OID 17720)
-- Name: pago trg_validar_pago_contrato; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_validar_pago_contrato BEFORE INSERT ON public.pago FOR EACH ROW EXECUTE FUNCTION public.fn_validar_pago_contrato();


--
-- TOC entry 3850 (class 2620 OID 17721)
-- Name: propuesta trg_validar_propuesta_activa; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_validar_propuesta_activa BEFORE INSERT ON public.propuesta FOR EACH ROW EXECUTE FUNCTION public.fn_validar_propuesta_activa();


--
-- TOC entry 3851 (class 2620 OID 17722)
-- Name: propuesta trg_validar_propuesta_propio_proyecto; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_validar_propuesta_propio_proyecto BEFORE INSERT ON public.propuesta FOR EACH ROW EXECUTE FUNCTION public.fn_validar_propuesta_propio_proyecto();


--
-- TOC entry 3806 (class 2606 OID 17723)
-- Name: calificacion fk_calificacion_calificado; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.calificacion
    ADD CONSTRAINT fk_calificacion_calificado FOREIGN KEY (id_calificado) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 3807 (class 2606 OID 17728)
-- Name: calificacion fk_calificacion_calificador; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.calificacion
    ADD CONSTRAINT fk_calificacion_calificador FOREIGN KEY (id_calificador) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 3808 (class 2606 OID 17733)
-- Name: calificacion fk_calificacion_contrato; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.calificacion
    ADD CONSTRAINT fk_calificacion_contrato FOREIGN KEY (id_contrato) REFERENCES public.contrato(id_contrato);


--
-- TOC entry 3809 (class 2606 OID 17738)
-- Name: cliente fk_cliente_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cliente
    ADD CONSTRAINT fk_cliente_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 3810 (class 2606 OID 17743)
-- Name: contrato fk_contrato_freelancer; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contrato
    ADD CONSTRAINT fk_contrato_freelancer FOREIGN KEY (id_freelancer) REFERENCES public.freelancer(id_freelancer);


--
-- TOC entry 3811 (class 2606 OID 17748)
-- Name: contrato fk_contrato_proyecto; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contrato
    ADD CONSTRAINT fk_contrato_proyecto FOREIGN KEY (id_proyecto) REFERENCES public.proyecto(id_proyecto);


--
-- TOC entry 3812 (class 2606 OID 17753)
-- Name: freelancer fk_freelancer_profesion; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.freelancer
    ADD CONSTRAINT fk_freelancer_profesion FOREIGN KEY (id_profesion) REFERENCES public.profesion(id_profesion);


--
-- TOC entry 3813 (class 2606 OID 17758)
-- Name: freelancer fk_freelancer_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.freelancer
    ADD CONSTRAINT fk_freelancer_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 3814 (class 2606 OID 17763)
-- Name: mensaje fk_mensaje_destinatario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mensaje
    ADD CONSTRAINT fk_mensaje_destinatario FOREIGN KEY (destinatario) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 3815 (class 2606 OID 17768)
-- Name: mensaje fk_mensaje_remitente; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mensaje
    ADD CONSTRAINT fk_mensaje_remitente FOREIGN KEY (remitente) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 3816 (class 2606 OID 17773)
-- Name: pago fk_pago_contrato; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pago
    ADD CONSTRAINT fk_pago_contrato FOREIGN KEY (id_contrato) REFERENCES public.contrato(id_contrato);


--
-- TOC entry 3817 (class 2606 OID 17778)
-- Name: pago fk_pago_metodo_pago; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pago
    ADD CONSTRAINT fk_pago_metodo_pago FOREIGN KEY (id_metodo_pago) REFERENCES public.metodo_pago(id_metodo_pago);


--
-- TOC entry 3818 (class 2606 OID 17783)
-- Name: propuesta fk_propuesta_freelancer; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.propuesta
    ADD CONSTRAINT fk_propuesta_freelancer FOREIGN KEY (id_freelancer) REFERENCES public.freelancer(id_freelancer);


--
-- TOC entry 3819 (class 2606 OID 17788)
-- Name: propuesta fk_propuesta_proyecto; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.propuesta
    ADD CONSTRAINT fk_propuesta_proyecto FOREIGN KEY (id_proyecto) REFERENCES public.proyecto(id_proyecto);


--
-- TOC entry 3820 (class 2606 OID 17793)
-- Name: proyecto fk_proyecto_categoria; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.proyecto
    ADD CONSTRAINT fk_proyecto_categoria FOREIGN KEY (id_categoria) REFERENCES public.categoria(id_categoria);


--
-- TOC entry 3821 (class 2606 OID 17798)
-- Name: proyecto fk_proyecto_cliente; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.proyecto
    ADD CONSTRAINT fk_proyecto_cliente FOREIGN KEY (id_cliente) REFERENCES public.cliente(id_cliente);


--
-- TOC entry 3822 (class 2606 OID 25613)
-- Name: token_2fa fk_token_2fa_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.token_2fa
    ADD CONSTRAINT fk_token_2fa_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuario(id_usuario) ON DELETE CASCADE;


--
-- TOC entry 4009 (class 0 OID 17518)
-- Dependencies: 274
-- Name: auditoria; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.auditoria ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4010 (class 0 OID 17526)
-- Dependencies: 276
-- Name: calificacion; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.calificacion ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4011 (class 0 OID 17535)
-- Dependencies: 278
-- Name: categoria; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.categoria ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4012 (class 0 OID 17540)
-- Dependencies: 280
-- Name: cliente; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.cliente ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4023 (class 0 OID 41905)
-- Dependencies: 307
-- Name: configuracion; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.configuracion ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4013 (class 0 OID 17544)
-- Dependencies: 282
-- Name: contrato; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.contrato ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4014 (class 0 OID 17551)
-- Dependencies: 284
-- Name: freelancer; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.freelancer ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4015 (class 0 OID 17559)
-- Dependencies: 286
-- Name: mensaje; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.mensaje ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4016 (class 0 OID 17569)
-- Dependencies: 288
-- Name: metodo_pago; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.metodo_pago ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4017 (class 0 OID 17575)
-- Dependencies: 290
-- Name: pago; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.pago ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4018 (class 0 OID 17586)
-- Dependencies: 292
-- Name: profesion; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.profesion ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4019 (class 0 OID 17592)
-- Dependencies: 294
-- Name: propuesta; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.propuesta ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4020 (class 0 OID 17603)
-- Dependencies: 296
-- Name: proyecto; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.proyecto ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4022 (class 0 OID 25603)
-- Dependencies: 305
-- Name: token_2fa; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.token_2fa ENABLE ROW LEVEL SECURITY;

--
-- TOC entry 4021 (class 0 OID 17615)
-- Dependencies: 298
-- Name: usuario; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.usuario ENABLE ROW LEVEL SECURITY;

-- Completed on 2026-12-08 17:38:12

--
-- PostgreSQL database dump complete
--


