-- Fix trg_piamaintbl_after_insert to skip non-numeric columns
CREATE OR REPLACE FUNCTION public.trg_piamaintbl_after_insert()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
DECLARE
    rec RECORD;
    col_value numeric;
BEGIN

    -- Loop sa lahat ng rows ng piainstruct (continuous)
    FOR rec IN 
        SELECT columnname, termsx, mopmaster
        FROM piainstruct
    LOOP

        BEGIN
            -- Kunin ang value ng column sa bagong insert
            EXECUTE format('SELECT ($1).%I::numeric', rec.columnname)
            INTO col_value
            USING NEW;

            -- Kapag may value at >0
            IF col_value IS NOT NULL AND col_value > 0 THEN
                -- I-update ang mopmaster column dynamically
                EXECUTE format(
                    'UPDATE piamaintbl
                     SET %I = $1
                     WHERE ctid = $2',
                     rec.mopmaster
                )
                USING col_value || rec.termsx, NEW.ctid;
            END IF;

        EXCEPTION
            WHEN OTHERS THEN
                -- Skip non-numeric columns (like c4000 with 'GAD')
                CONTINUE;
        END;

    END LOOP;

    RETURN NEW;
END;
$function$;
