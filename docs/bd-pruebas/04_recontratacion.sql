-- v1.3.0 (RFC-001): volver a contratar después de cancelar un contrato.
-- Regla: un proyecto tiene como máximo un contrato vigente, sin contar los cancelados.
-- El freelancer del contrato cancelado no puede volver a postular a ese proyecto.

SET client_encoding = 'UTF8';

BEGIN;

-- 1. Un solo contrato vigente por proyecto (antes era uno solo, incluso cancelado)
ALTER TABLE public.contrato DROP CONSTRAINT uq_contrato_proyecto;
CREATE UNIQUE INDEX uq_contrato_vigente ON public.contrato (id_proyecto)
    WHERE estado <> 'cancelado';

-- 2. Nuevo estado de la propuesta: cancelada
ALTER TABLE public.propuesta DROP CONSTRAINT chk_propuesta_estado;
ALTER TABLE public.propuesta ADD CONSTRAINT chk_propuesta_estado
    CHECK (estado IN ('pendiente', 'aceptada', 'rechazada', 'cancelada'));

-- 3. Al cancelar el contrato, su propuesta aceptada pasa a cancelada
CREATE FUNCTION public.fn_contrato_cancelar_propuesta() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF NEW.estado = 'cancelado' AND OLD.estado = 'activo' THEN
        UPDATE propuesta SET estado = 'cancelada'
        WHERE id_proyecto = NEW.id_proyecto
          AND id_freelancer = NEW.id_freelancer
          AND estado = 'aceptada';
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_contrato_cancelar_propuesta
    AFTER UPDATE OF estado ON public.contrato
    FOR EACH ROW EXECUTE FUNCTION public.fn_contrato_cancelar_propuesta();

-- 4. Solo se contrata a partir de una propuesta pendiente
CREATE OR REPLACE FUNCTION public.fn_aceptar_propuesta() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    UPDATE propuesta SET estado = 'aceptada'
    WHERE id_proyecto = NEW.id_proyecto
      AND id_freelancer = NEW.id_freelancer
      AND estado = 'pendiente';

    IF NOT FOUND THEN
        RAISE EXCEPTION 'El freelancer no tiene una propuesta pendiente en este proyecto.';
    END IF;
    RETURN NEW;
END;
$$;

-- 5. Al contratar se rechazan solo las pendientes; las canceladas no cambian
CREATE OR REPLACE FUNCTION public.fn_cerrar_propuestas() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    UPDATE propuesta SET estado = 'rechazada'
    WHERE id_proyecto = NEW.id_proyecto
      AND id_freelancer <> NEW.id_freelancer
      AND estado = 'pendiente';
    RETURN NEW;
END;
$$;

-- 6. El freelancer con un contrato cancelado no vuelve a postular
CREATE OR REPLACE FUNCTION public.fn_validar_propuesta_activa() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
v_existe INTEGER;
BEGIN
    IF EXISTS (
        SELECT 1 FROM contrato
        WHERE id_proyecto = NEW.id_proyecto
          AND id_freelancer = NEW.id_freelancer
          AND estado = 'cancelado'
    ) THEN
        RAISE EXCEPTION 'No puedes volver a postular: tu contrato en este proyecto fue cancelado.';
    END IF;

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

-- 7. Datos anteriores: propuestas aceptadas cuyo contrato ya estaba cancelado
UPDATE public.propuesta p SET estado = 'cancelada'
FROM public.contrato c
WHERE c.id_proyecto = p.id_proyecto
  AND c.id_freelancer = p.id_freelancer
  AND c.estado = 'cancelado'
  AND p.estado = 'aceptada';

COMMIT;