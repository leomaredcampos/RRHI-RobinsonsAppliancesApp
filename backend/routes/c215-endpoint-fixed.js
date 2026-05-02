// ========== 5. GET C215 OPTIONS (UPDATED WITH LOGGING) ==========
router.get("/get-c215-options", async (req, res) => {
    try {
        const { sku, c238, promotype } = req.query;
        if (!sku || !c238 || !promotype) return res.json({ success: false, c215Options: [] });
        
        // Validate and sanitize inputs
        const sanitizedSku = typeof sku === 'string' ? sku.trim() : '';
        const sanitizedC238 = typeof c238 === 'string' ? c238.trim() : '';
        const sanitizedPromotype = typeof promotype === 'string' ? promotype.trim() : '';
        
        if (!sanitizedSku || !sanitizedC238 || !sanitizedPromotype) {
            return res.json({ success: false, c215Options: [] });
        }
        
        console.log('🔍 GET C215 OPTIONS - SKU: %s, C238: %s, Promo: %s', sanitizedSku, sanitizedC238, sanitizedPromotype);
        const query = `SELECT DISTINCT c215 as c215_value, c9 as sku, c10 as description FROM piamaintbl WHERE c220 = $1 AND c238 = $2 AND promotype = $3 AND c215 IS NOT NULL AND c215 != '' AND c215 != '0' AND c215 NOT ILIKE '%Parent%' AND startdate <= CURRENT_DATE AND enddate >= CURRENT_DATE AND statusx != 'deactivated' ORDER BY c215`;
        const result = await pool.query(query, [sanitizedSku, sanitizedC238, sanitizedPromotype]);
        console.log('   📋 Found %d C215 options', result.rows.length);
        if (result.rows.length === 0) {
            console.log('   ⚠️ No exact match. Checking with LIKE...');
            const checkQuery = `SELECT DISTINCT c220, c238, c215, c9 FROM piamaintbl WHERE c220 = $1 AND c238 LIKE $2 AND promotype = $3 LIMIT 5`;
            const checkResult = await pool.query(checkQuery, [sanitizedSku, `%${sanitizedC238}%`, sanitizedPromotype]);
            console.log('   📊 LIKE query found %d records:', checkResult.rows.length, checkResult.rows);
        }
        const c215Options = result.rows.map(row => ({ value: row.c215_value, description: row.description || row.c215_value }));
        res.json({ success: true, c215Options });
    } catch (error) {
        console.error('❌ Error in get-c215-options:', error);
        res.status(500).json({ success: false, c215Options: [] });
    }
});
