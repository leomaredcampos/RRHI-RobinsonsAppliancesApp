-- Check PIASETUP configuration for FREEZER file
-- The file being uploaded: "FREEZER & CHILLER_PLExhibit Promo Memo_April 1-30, 2026_GWP 47003 v2 2.xlsx"
-- Sheet: "PROMO MEMO"
-- Expected promotype: "Exhibit3"

SELECT id, sheetname, promotype, rowwithnumber, rowstart, categoryx, useremail, filename
FROM piasetup 
WHERE sheetname = 'PROMO MEMO' 
  AND promotype = 'Exhibit3';

-- Also check if there are other Exhibit variations
SELECT id, sheetname, promotype, rowwithnumber, rowstart, categoryx, useremail, filename
FROM piasetup 
WHERE sheetname = 'PROMO MEMO' 
  AND promotype LIKE 'Exhibit%'
ORDER BY promotype;
