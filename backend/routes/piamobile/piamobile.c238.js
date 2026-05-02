// ========== backend/routes/piamobile/piamobile.c238.js ==========
// C238 OPTIONS ENDPOINT FOR PIA MOBILE
// Contains: GET /get-c238-options

import express from "express";
import { pool } from "./piamobile.helpers.js";

const router = express.Router();

// ========== GET C238 OPTIONS ==========
router.get("/get-c238-options", async (req, res) => {
    try {
        let { sku, promotype } = req.query;
        if (sku && typeof sku !== 'string') {
            return res.status(400).json({ success: false, message: 'Invalid SKU parameter' });
        }
        if (promotype && typeof promotype !== 'string') {
            return res.status(400).json({ success: false, message: 'Invalid promotype parameter' });
        }
        sku = typeof sku === 'string' ? sku.trim() : '';
        promotype = typeof promotype === 'string' ? promotype.trim() : '';
        
        if (!sku || !promotype) {
            return res.json({ 
                success: false, 
                options: [],
                message: "SKU and Promo Type required" 
            });
        }

        console.log(`\n🔍 GET C238 OPTIONS - SKU: ${sku}, Promo: ${promotype}`);

        const query = `
            SELECT DISTINCT c238 as value 
            FROM piamaintbl 
            WHERE c220 = $1 
              AND promotype = $2 
              AND c238 IS NOT NULL 
              AND c238 != '' 
              AND startdate <= CURRENT_DATE 
              AND enddate >= CURRENT_DATE 
              AND statusx != 'deactivated' 
              AND writemade != 'deleted'
            ORDER BY c238
        `;
        
        const result = await pool.query(query, [sku, promotype]);
        
        const options = result.rows.map(row => ({ 
            value: row.value, 
            description: row.value 
        }));

        console.log(`   📋 Found ${options.length} C238 options`);

        res.json({ 
            success: true, 
            options 
        });

    } catch (error) {
        console.error("❌ Error in get-c238-options:", error);
        res.status(500).json({ 
            success: false, 
            options: [],
            message: error.message 
        });
    }
});

export default router;