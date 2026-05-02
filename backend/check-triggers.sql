-- Check all triggers on piamaintbl table
SELECT 
    tgname AS trigger_name,
    pg_get_triggerdef(oid) AS trigger_definition
FROM pg_trigger 
WHERE tgrelid = 'piamaintbl'::regclass
AND tgisinternal = false;

-- To disable a specific trigger (run after checking which one uses dblink):
-- ALTER TABLE piamaintbl DISABLE TRIGGER trigger_name_here;

-- To disable ALL triggers on piamaintbl (temporary fix):
-- ALTER TABLE piamaintbl DISABLE TRIGGER ALL;

-- To re-enable all triggers later:
-- ALTER TABLE piamaintbl ENABLE TRIGGER ALL;
