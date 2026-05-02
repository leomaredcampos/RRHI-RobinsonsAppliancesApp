// ========== backend/routes/piamobile/piamobile.c215.js ==========
// C215 ENDPOINTS FOR PIA MOBILE
// Contains: GET /get-c215-options, POST /get-c215-details, 
//           POST /get-c215-item-details, POST /get-c215-computation

import express from "express";
import { 
    pool,
    cleanNumber,
    getActivePiamaintblRow 
} from "./piamobile.helpers.js";

const router = express.Router();

// ========== GET C215 OPTIONS ==========
router.get("/get-c215-options", async (req, res) => {
    try {
        let { sku, c238, promotype } = req.query;
        
        if (!sku || !c238 || !promotype) {
            return res.json({ 
                success: false, 
                c215Options: [],
                message: "SKU, C238, and Promo Type required" 
            });
        }
        
        if (typeof sku !== 'string' || typeof c238 !== 'string' || typeof promotype !== 'string') {
            return res.status(400).json({ 
                success: false, 
                c215Options: [],
                message: "Invalid parameter types" 
            });
        }
        
        sku = String(sku).trim();
        c238 = String(c238).trim();
        promotype = String(promotype).trim();
        
        const query = `
            SELECT DISTINCT ON (c215) 
                c215 as c215_value, 
                c9 as sku, 
                c10 as description,
                promox
            FROM piamaintbl 
            WHERE c220 = $1 
                AND c238 = $2 
                AND promotype = $3 
                AND c215 IS NOT NULL 
                AND c215 != '' 
                AND c215 != '0'
                AND c215 NOT ILIKE '%Parent%' 
                AND startdate <= CURRENT_DATE 
                AND enddate >= CURRENT_DATE 
                AND statusx != 'deactivated' 
            ORDER BY c215, promox DESC
        `;
        
        const result = await pool.query(query, [sku, c238, promotype]);
        
        console.log(`📊 Found ${result.rows.length} unique C215 options:`);
        result.rows.forEach(row => {
            console.log(`   - ${row.c215_value}: ${row.description} (promox: ${row.promox})`);
        });
        
        const c215Options = result.rows.map(row => ({ 
            value: row.c215_value,
            sku: row.sku,
            description: row.description || row.c215_value,
            promox: row.promox
        }));
        
        res.json({ success: true, c215Options });
        
    } catch (error) {
        console.error("❌ Error in get-c215-options:", error);
        res.status(500).json({ 
            success: false, 
            c215Options: [],
            message: error.message 
        });
    }
});

// ========== GET C215 DETAILS (BY PARENT SKU) ==========
router.post("/get-c215-details", async (req, res) => {
    try {
        let { parentSku, promotype } = req.body;
        
        if (promotype !== 'Bundle') {
            return res.json({ 
                success: false, 
                message: "Not a Bundle promo type",
                c215Options: [] 
            });
        }
        
        if (typeof parentSku !== 'string') {
            return res.status(400).json({ 
                success: false, 
                message: "Invalid parentSku parameter type",
                c215Options: [] 
            });
        }
        
        parentSku = String(parentSku).trim();

        console.log(`\n🔍 GET C215 OPTIONS - Parent SKU: ${parentSku}`);

        const parentRow = await getActivePiamaintblRow(parentSku, 'Bundle');
        
        if (!parentRow) {
            console.log(`⚠️ No active Bundle promotion found for Parent SKU ${parentSku}`);
            return res.json({ 
                success: false, 
                message: "No active Bundle promotion found for Parent",
                c215Options: [] 
            });
        }

        const parentC238 = parentRow.c238 ? parentRow.c238.toString().trim() : '';
        console.log(`   👪 Parent C238: "${parentC238}"`);

        const query = `
            SELECT 
                pm.c215 as c215_value,
                pm.c9 as sku,
                pm.c10 as description,
                pm.c11 as brand,
                pm.c13 as srp,
                pm.c238 as c238,
                pm.freedisplay,
                pm.startdate,
                pm.enddate
            FROM piamaintbl pm
            WHERE pm.c220 = $1
              AND pm.promotype = 'Bundle'
              AND pm.c215 IS NOT NULL 
              AND pm.c215 != '' 
              AND pm.c215 != '0'
              AND pm.c215 NOT ILIKE '%Parent%'
              AND pm.c238 = $2
              AND pm.startdate <= CURRENT_DATE
              AND pm.enddate >= CURRENT_DATE
              AND pm.statusx != 'deactivated'
            ORDER BY pm.c215
        `;
        
        const result = await pool.query(query, [parentSku, parentC238]);
        
        const c215Options = result.rows.map(row => ({
            value: row.c215_value,
            sku: row.sku,
            description: row.description || row.c215_value,
            brand: row.brand || '',
            srp: cleanNumber(row.srp),
            c238: row.c238 || '',
            freedisplay: row.freedisplay || '',
            startdate: row.startdate,
            enddate: row.enddate
        }));

        console.log(`   📋 Found ${c215Options.length} C215 options:`);
        c215Options.forEach(opt => console.log(`      - ${opt.value}: ${opt.description}`));

        return res.json({
            success: true,
            parentSku: parentSku,
            parentC238: parentC238,
            c215Options: c215Options,
            totalOptions: c215Options.length
        });

    } catch (error) {
        console.error("❌ ERROR in get-c215-options:", error);
        return res.status(500).json({ 
            success: false, 
            message: "Server error: " + error.message,
            c215Options: [] 
        });
    }
});

// ========== GET C215 DETAILS (BY C215 VALUE) ==========
router.post("/get-c215-details-by-value", async (req, res) => {
    try {
        const { c215Value, promotype } = req.body;
        
        if (!c215Value) {
            return res.json({ 
                success: false, 
                message: "C215 value required",
                c215Item: null 
            });
        }

        console.log(`\n🔍 GET C215 DETAILS - C215 Value: ${c215Value}`);

        const skuQuery = `
            SELECT 
                pm.c9 as sku,
                pm.c10 as description,
                pm.c11 as brand,
                pm.c13 as srp,
                pm.freedisplay,
                pm.c238 as c238_value,
                pm.startdate,
                pm.enddate
            FROM piamaintbl pm
            WHERE pm.c9 = $1
              AND pm.startdate <= CURRENT_DATE
              AND pm.enddate >= CURRENT_DATE
              AND pm.statusx != 'deactivated'
            ORDER BY pm.enddate DESC
            LIMIT 1
        `;
        
        const skuResult = await pool.query(skuQuery, [c215Value]);
        
        if (skuResult.rows.length === 0) {
            const inactiveQuery = `
                SELECT 
                    pm.c9 as sku,
                    pm.c10 as description,
                    pm.c11 as brand,
                    pm.c13 as srp,
                    pm.freedisplay,
                    pm.c238 as c238_value
                FROM piamaintbl pm
                WHERE pm.c9 = $1
                ORDER BY pm.enddate DESC
                LIMIT 1
            `;
            
            const inactiveResult = await pool.query(inactiveQuery, [c215Value]);
            
            if (inactiveResult.rows.length > 0) {
                const item = inactiveResult.rows[0];
                return res.json({
                    success: true,
                    c215Item: {
                        sku: item.sku,
                        description: item.description || '',
                        brand: item.brand || '',
                        srp: cleanNumber(item.srp),
                        freedisplay: item.freedisplay || '',
                        c238: item.c238_value || '',
                        active: false,
                        message: "No active promotion"
                    }
                });
            }
            
            return res.json({
                success: true,
                c215Item: {
                    sku: c215Value,
                    description: "SKU not found",
                    brand: "",
                    srp: 0,
                    freedisplay: "",
                    c238: "",
                    found: false
                }
            });
        }

        const item = skuResult.rows[0];

        return res.json({
            success: true,
            c215Item: {
                sku: item.sku,
                description: item.description || '',
                brand: item.brand || '',
                srp: cleanNumber(item.srp),
                freedisplay: item.freedisplay || '',
                c238: item.c238_value || '',
                active: true
            }
        });

    } catch (error) {
        console.error("❌ ERROR in get-c215-details:", error);
        return res.status(500).json({ 
            success: false, 
            message: "Server error: " + error.message,
            c215Item: null 
        });
    }
});

// ========== GET C215 ITEM DETAILS (WITH PARENT SKU) ==========
router.post("/get-c215-item-details", async (req, res) => {
    try {
        let { c215Value, parentSku } = req.body;
        
        if (!c215Value || !parentSku) {
            return res.json({ 
                success: false, 
                message: "C215 value and Parent SKU required",
                item: null 
            });
        }
        
        if (typeof c215Value !== 'string' || typeof parentSku !== 'string') {
            return res.status(400).json({ 
                success: false, 
                message: "Invalid parameter types",
                item: null 
            });
        }
        
        c215Value = String(c215Value).trim();
        parentSku = String(parentSku).trim();

        console.log(`\n🔍 GET C215 ITEM DETAILS - C215 Value: ${c215Value}, Parent SKU: ${parentSku}`);

        const query = `
            SELECT 
                pm.c9 as sku,
                pm.c10 as description,
                pm.c11 as brand,
                pm.c13 as srp,
                pm.freedisplay,
                pm.c215 as c215_value,
                pm.c220 as c220_value,
                pm.c238 as c238,
                pm.startdate,
                pm.enddate
            FROM piamaintbl pm
            WHERE pm.c220 = $1
              AND pm.c215 = $2
              AND pm.promotype = 'Bundle'
              AND pm.startdate <= CURRENT_DATE
              AND pm.enddate >= CURRENT_DATE
              AND pm.statusx != 'deactivated'
            LIMIT 1
        `;
        
        const result = await pool.query(query, [parentSku, c215Value]);
        
        if (result.rows.length === 0) {
            const fallbackQuery = `
                SELECT 
                    pm.c9 as sku,
                    pm.c10 as description,
                    pm.c11 as brand,
                    pm.c13 as srp,
                    pm.freedisplay,
                    pm.c215 as c215_value,
                    pm.c220 as c220_value,
                    pm.c238 as c238
                FROM piamaintbl pm
                WHERE pm.c220 = $1
                  AND pm.c215 = $2
                ORDER BY pm.enddate DESC
                LIMIT 1
            `;
            
            const fallbackResult = await pool.query(fallbackQuery, [parentSku, c215Value]);
            
            if (fallbackResult.rows.length > 0) {
                const item = fallbackResult.rows[0];
                return res.json({
                    success: true,
                    item: {
                        sku: item.sku,
                        description: item.description || '',
                        brand: item.brand || '',
                        srp: cleanNumber(item.srp),
                        freedisplay: item.freedisplay || '',
                        c215: item.c215_value,
                        c220: item.c220_value,
                        c238: item.c238 || '',
                        active: false,
                        message: "No active promotion"
                    }
                });
            }
            
            return res.json({
                success: false,
                message: "Item not found",
                item: null
            });
        }

        const item = result.rows[0];
        return res.json({
            success: true,
            item: {
                sku: item.sku,
                description: item.description || '',
                brand: item.brand || '',
                srp: cleanNumber(item.srp),
                freedisplay: item.freedisplay || '',
                c215: item.c215_value,
                c220: item.c220_value,
                c238: item.c238 || '',
                active: true
            }
        });

    } catch (error) {
        console.error("❌ ERROR in get-c215-item-details:", error);
        return res.status(500).json({ 
            success: false, 
            message: "Server error: " + error.message,
            item: null 
        });
    }
});

export default router;