-- Fix rowwithnumber for PROMO MEMO + Regular - PL
-- Current value: 7
-- Should be: 8 (to read row 8 which contains NOX column headers)

UPDATE piasetup 
SET rowwithnumber = 8 
WHERE sheetname = 'PROMO MEMO' 
  AND promotype = 'Regular - PL';

-- Verify the update
SELECT sheetname, promotype, rowwithnumber
FROM piasetup 
WHERE sheetname = 'PROMO MEMO' 
  AND promotype = 'Regular - PL';
