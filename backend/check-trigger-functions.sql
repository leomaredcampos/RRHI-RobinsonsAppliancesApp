-- Check all trigger functions on piamaintbl
SELECT 
    t.tgname AS trigger_name,
    p.proname AS function_name,
    pg_get_functiondef(p.oid) AS function_definition
FROM pg_trigger t
JOIN pg_proc p ON t.tgfoid = p.oid
WHERE t.tgrelid = 'piamaintbl'::regclass
AND t.tgisinternal = false
ORDER BY t.tgname;

-- Specifically check the skip_invalid function
SELECT pg_get_functiondef('trg_piamaintbl_skip_invalid'::regproc);

-- Check set_freedisplay function
SELECT pg_get_functiondef('set_freedisplay'::regproc);

-- Check set_promox_from_promono function
SELECT pg_get_functiondef('set_promox_from_promono'::regproc);
