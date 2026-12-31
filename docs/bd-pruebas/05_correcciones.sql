-- v1.3.1 (SC-003): correcciones de contratos, pagos y auditoría.
-- Se ejecuta una sola vez, después de 04_recontratacion.sql.

SET client_encoding = 'UTF8';

BEGIN;

-- 1. Contrato: no se completa dos veces ni se cancela si su pago ya está confirmado.
--    Como al cancelar un proyecto también se cancela su contrato, la regla cubre los dos casos.
CREATE OR REPLACE FUNCTION public.fn_validar_cancelacion_contrato() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF OLD.estado = 'completado' AND NEW.estado = 'completado' THEN
        RAISE EXCEPTION 'El contrato ya fue completado.';
    END IF;

    IF NEW.estado <> OLD.estado AND NOT (
        (OLD.estado = 'activo' AND NEW.estado IN ('completado', 'cancelado'))
        OR (OLD.estado = 'completado' AND NEW.estado = 'activo')
    ) THEN
        RAISE EXCEPTION 'Transición de estado no permitida en contrato % (de % a %)', OLD.id_contrato, OLD.estado, NEW.estado;
    END IF;

    IF NEW.estado = 'cancelado' AND OLD.estado <> 'cancelado' AND EXISTS (
        SELECT 1 FROM pago WHERE id_contrato = NEW.id_contrato AND estado = 'pagado'
    ) THEN
        RAISE EXCEPTION 'No se puede cancelar: el pago de este contrato ya fue confirmado.';
    END IF;
    RETURN NEW;
END;
$$;

-- 2. Pago: cubre al menos el monto acordado y no supera el presupuesto
CREATE OR REPLACE FUNCTION public.fn_validar_pago_contrato() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_presupuesto NUMERIC(10,2);
    v_acordado    NUMERIC(10,2);
BEGIN
    SELECT p.presupuesto, pr.monto_propuesto INTO v_presupuesto, v_acordado
    FROM contrato c
    JOIN proyecto p ON p.id_proyecto = c.id_proyecto
    LEFT JOIN propuesta pr ON pr.id_proyecto = c.id_proyecto
         AND pr.id_freelancer = c.id_freelancer AND pr.estado = 'aceptada'
    WHERE c.id_contrato = NEW.id_contrato;

    IF NEW.monto > v_presupuesto THEN
        RAISE EXCEPTION 'El monto del pago supera el presupuesto disponible del proyecto.';
    END IF;

    IF NEW.monto < v_acordado THEN
        RAISE EXCEPTION 'El pago no puede ser menor al monto acordado ($%).', v_acordado;
    END IF;
    RETURN NEW;
END;
$$;

-- 3. Pago: no se confirma si el contrato está cancelado.
--    FOR SHARE hace esperar a una cancelación simultánea del mismo contrato.
CREATE FUNCTION public.fn_validar_confirmacion_pago() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_estado VARCHAR(20);
BEGIN
    IF NEW.estado = 'pagado' AND OLD.estado <> 'pagado' THEN
        SELECT estado INTO v_estado FROM contrato WHERE id_contrato = NEW.id_contrato FOR SHARE;
        IF v_estado = 'cancelado' THEN
            RAISE EXCEPTION 'No se puede confirmar el pago de un contrato cancelado.';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_validar_confirmacion_pago
    BEFORE UPDATE OF estado ON public.pago
    FOR EACH ROW EXECUTE FUNCTION public.fn_validar_confirmacion_pago();

-- 4. Proyecto: la entrega puede ser el mismo día de la publicación.
--    El servidor guarda la hora en UTC, por eso se restan las 5 horas de Ecuador.
ALTER TABLE public.proyecto DROP CONSTRAINT chk_proyecto_fecha_entrega;
ALTER TABLE public.proyecto ADD CONSTRAINT chk_proyecto_fecha_entrega
    CHECK (fecha_entrega IS NULL OR fecha_entrega >= (fecha_publicacion - INTERVAL '5 hours')::date);

-- 5. Auditoría: usuario responsable y sin datos sensibles
ALTER TABLE public.auditoria ADD COLUMN id_usuario INTEGER;
ALTER TABLE public.auditoria ADD CONSTRAINT fk_auditoria_usuario
    FOREIGN KEY (id_usuario) REFERENCES public.usuario (id_usuario);

CREATE OR REPLACE FUNCTION public.fn_auditoria() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_antes   JSONB;
    v_despues JSONB;
    v_fila    JSONB;
    v_usuario INTEGER;
BEGIN
    IF TG_OP <> 'INSERT' THEN v_antes := to_jsonb(OLD); END IF;
    IF TG_OP <> 'DELETE' THEN v_despues := to_jsonb(NEW); END IF;
    v_fila := COALESCE(v_despues, v_antes);

    -- La API indica quién actúa cuando no se puede saber por los datos (el administrador)
    v_usuario := NULLIF(current_setting('app.id_usuario', true), '')::INTEGER;

    -- En los demás casos, la operación solo la puede hacer el dueño del registro
    IF v_usuario IS NULL THEN
        IF TG_TABLE_NAME = 'token_2fa'
           OR (TG_TABLE_NAME = 'usuario' AND (TG_OP = 'INSERT' OR v_antes->>'estado' = v_despues->>'estado')) THEN
            v_usuario := (v_fila->>'id_usuario')::INTEGER;
        ELSIF TG_TABLE_NAME = 'propuesta' AND TG_OP <> 'UPDATE' THEN
            SELECT id_usuario INTO v_usuario FROM freelancer
            WHERE id_freelancer = (v_fila->>'id_freelancer')::INTEGER;
        ELSIF TG_TABLE_NAME IN ('proyecto', 'propuesta', 'contrato') THEN
            SELECT cl.id_usuario INTO v_usuario
            FROM proyecto p JOIN cliente cl ON cl.id_cliente = p.id_cliente
            WHERE p.id_proyecto = (v_fila->>'id_proyecto')::INTEGER;
        ELSIF TG_TABLE_NAME = 'pago' THEN
            SELECT cl.id_usuario INTO v_usuario
            FROM contrato c
            JOIN proyecto p ON p.id_proyecto = c.id_proyecto
            JOIN cliente cl ON cl.id_cliente = p.id_cliente
            WHERE c.id_contrato = (v_fila->>'id_contrato')::INTEGER;
        END IF;
    END IF;

    INSERT INTO auditoria (tabla, operacion, id_registro, datos_anteriores, datos_nuevos, id_usuario)
    VALUES (TG_TABLE_NAME, TG_OP, (v_fila->>TG_ARGV[0])::INTEGER,
            v_antes - 'contrasena' - 'token_hash', v_despues - 'contrasena' - 'token_hash', v_usuario);
    RETURN NULL;
END;
$$;

DROP TRIGGER trg_auditoria_usuario ON public.usuario;
CREATE TRIGGER trg_auditoria_usuario AFTER INSERT OR UPDATE OR DELETE ON public.usuario
    FOR EACH ROW EXECUTE FUNCTION public.fn_auditoria('id_usuario');
CREATE TRIGGER trg_auditoria_proyecto AFTER INSERT OR UPDATE ON public.proyecto
    FOR EACH ROW EXECUTE FUNCTION public.fn_auditoria('id_proyecto');
CREATE TRIGGER trg_auditoria_propuesta AFTER INSERT OR UPDATE OR DELETE ON public.propuesta
    FOR EACH ROW EXECUTE FUNCTION public.fn_auditoria('id_propuesta');
CREATE TRIGGER trg_auditoria_token_2fa AFTER INSERT OR UPDATE ON public.token_2fa
    FOR EACH ROW EXECUTE FUNCTION public.fn_auditoria('id_token');

-- 6. Registros anteriores: se quita el hash de las contraseñas
UPDATE public.auditoria
SET datos_anteriores = datos_anteriores - 'contrasena',
    datos_nuevos = datos_nuevos - 'contrasena'
WHERE tabla = 'usuario';

COMMIT;