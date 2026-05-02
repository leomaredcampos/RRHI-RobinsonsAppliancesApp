-- Check c4000 column type in piamaintbl
SELECT 
    column_name, 
    data_type, 
    character_maximum_length,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'piamaintbl' 
AND column_name = 'c4000';

-- Also check if there are any numeric columns that might be receiving GAD
SELECT 
    column_name, 
    data_type
FROM information_schema.columns 
WHERE table_name = 'piamaintbl' 
AND data_type IN ('numeric', 'integer', 'bigint', 'smallint')
AND column_name LIKE 'c%'
ORDER BY column_name;
