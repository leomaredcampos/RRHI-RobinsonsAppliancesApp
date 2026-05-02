// ========== backend/routes/piamobile/piamobile.product.js ==========
// PRODUCT ENDPOINTS FOR PIA MOBILE
// Contains: POST /get-product-by-sku, GET /get-sku-list

import express from "express";
import { 
    pool,
    getUserInfo, 
    buildAccessConditions, 
    getActivePiaControl, 
    applyPiaControlRules 
} from "./piamobile.helpers.js";

const router = express.Router();

// ========== GET PRODUCT BY SKU ==========
router.post("/get-product-by-sku", async (req, res) => {
    try {
        const { sku, email, storeCode, promotype } = req.body;
        
        if (!sku || typeof sku !== 'string' || !sku.trim()) {
            return res.json({ success: false, found: false, message: "Please enter SKU", data: null, availablePromoTypes: [] });
        }
        
        if (email && typeof email !== 'string') {
            return res.json({ success: false, found: false, message: "Invalid email format", data: null, availablePromoTypes: [] });
        }
        
        if (storeCode && typeof storeCode !== 'string') {
            return res.json({ success: false, found: false, message: "Invalid store code format", data: null, availablePromoTypes: [] });
        }
        
        if (promotype && typeof promotype !== 'string') {
            return res.json({ success: false, found: false, message: "Invalid promo type format", data: null, availablePromoTypes: [] });
        }

        // Get user info if email provided
        let userInfo = null;
        let accessCondition = { condition: '1=1', params: [] };
        let targetStoreCode = storeCode;
        
        if (email) {
            userInfo = await getUserInfo(email);
            if (userInfo) {
                accessCondition = buildAccessConditions(userInfo);
                
                // If Store department, use their store code
                const deptType = (userInfo.deptx || "").trim().toLowerCase();
                if (deptType === 'store') {
                    targetStoreCode = userInfo.StoreCode;
                }
            }
        }

        if (!targetStoreCode) {
            return res.json({ success: false, found: false, message: "Store code required", data: null, availablePromoTypes: [] });
        }

        // ===== GET PRODUCT INFO - MAY CONDITION PARA SA PROMO TYPE =====
        let productQuery;
        let queryParams;
        let productResult;
        
        if (promotype && promotype.trim() !== '') {
            // MAY SPECIFIC PROMO TYPE - kunin ang dates para sa promo type na ito
            productQuery = `
                SELECT c9, c10 as description, c11 as brand, c16, c221, freedisplay, startdate, enddate, c215, c238
                FROM piamaintbl 
                WHERE c9 = $1 AND promotype = $2
                ORDER BY enddate DESC
                LIMIT 1
            `;
            queryParams = [sku.trim(), promotype.trim()];
            console.log(`🔍 Getting dates for specific promo type: ${promotype}`);
            
            productResult = await pool.query(productQuery, queryParams);
            
            // Kung walang record para sa specific promo type, gamitin ang generic
            if (productResult.rows.length === 0) {
                console.log(`⚠️ No record found for promo type ${promotype}, using generic query`);
                productQuery = `
                    SELECT c9, c10 as description, c11 as brand, c16, c221, freedisplay, startdate, enddate, c215, c238
                    FROM piamaintbl 
                    WHERE c9 = $1 
                    ORDER BY enddate DESC
                    LIMIT 1
                `;
                productResult = await pool.query(productQuery, [sku.trim()]);
            }
        } else {
            // WALANG PROMO TYPE - kunin ang pinakamalaking enddate (initial load)
            productQuery = `
                SELECT c9, c10 as description, c11 as brand, c16, c221, freedisplay, startdate, enddate, c215, c238
                FROM piamaintbl 
                WHERE c9 = $1 
                ORDER BY enddate DESC
                LIMIT 1
            `;
            queryParams = [sku.trim()];
            console.log(`🔍 Getting max enddate for SKU (initial load)`);
            
            productResult = await pool.query(productQuery, queryParams);
        }
        
        console.log('🔍 c16 raw value:', productResult.rows[0].c16);
        console.log('🔍 full product row:', productResult.rows[0]);

        // ===== HANAPIN ANG EXPIRED RECORD PARA SA SKU AT STORECODE =====
        let expiredMessage = null;

        const expiredQuery = `
            SELECT pm.startdate, pm.enddate, pm.promotype
            FROM piamaintbl pm
            INNER JOIN piastorecode ps ON 
                CAST(ps.promono AS TEXT) = pm.promono
                AND ps.promotype = pm.promotype
                AND ps.sheetname = pm.sheetname
            WHERE pm.c9 = $1
                AND ps.storecode = $2
                AND pm.enddate < CURRENT_DATE
                AND (ps.writemade IS NULL OR ps.writemade != 'deleted')
            ORDER BY pm.enddate DESC
            LIMIT 1
        `;
        
        const expiredResult = await pool.query(expiredQuery, [sku.trim(), targetStoreCode]);
        
        if (expiredResult.rows.length > 0) {
            const startDate = new Date(expiredResult.rows[0].startdate).toLocaleDateString('en-PH');
            const expiredDate = new Date(expiredResult.rows[0].enddate).toLocaleDateString('en-PH');
            const promoType = expiredResult.rows[0].promotype;
            expiredMessage = `This item was last active from ${startDate} until ${expiredDate} (${promoType})`;
            console.log(`📋 Expired message for SKU`);
        }

        // Get active piacontrol rules
        const piaControlRules = await getActivePiaControl();

        // Get all active promo types for this SKU from piamaintbl (date range check)
        const promosQuery = `
            SELECT DISTINCT pm.promotype
            FROM piamaintbl pm
            WHERE pm.c9 = $1 
                AND pm.promotype IS NOT NULL 
                AND pm.promotype != ''
                AND pm.startdate <= CURRENT_DATE
                AND pm.enddate >= CURRENT_DATE
                AND (pm.writemade IS NULL OR pm.writemade = '' OR pm.writemade != 'deleted')
        `;
        const promosResult = await pool.query(promosQuery, [sku.trim()]);
        let allPromoTypes = promosResult.rows.map(row => row.promotype);

        console.log(`📋 All active promo types for SKU`);

        // If no active promo types found
        if (allPromoTypes.length === 0) {
            return res.json({
                success: true,
                found: true,
                data: {
                    c9: productResult.rows[0].c9,
                    c10: productResult.rows[0].description || "",
                    c11: productResult.rows[0].brand || "",
                    c16: productResult.rows[0].c16 ? parseFloat(productResult.rows[0].c16) : null,
                    c221: productResult.rows[0].c221 || "",
                    freedisplay: productResult.rows[0].freedisplay || "",
                    startdate: productResult.rows[0].startdate,
                    enddate: productResult.rows[0].enddate,
                    c215: productResult.rows[0].c215,
                    c238: productResult.rows[0].c238
                },
                availablePromoTypes: [],
                expiredMessage: expiredMessage
            });
        }

        // Filter by store access if targetStoreCode is provided
        let storeFilteredPromoTypes = allPromoTypes;
        if (targetStoreCode) {
            console.log(`🔍 Filtering by store code: ${targetStoreCode}`);
            
            // Base query without access condition
            let storePromoQuery = `
                SELECT DISTINCT ps.promotype
                FROM piastorecode ps
                JOIN piamaintbl pm ON CAST(ps.promono AS TEXT) = pm.promono
                                    AND ps.promotype = pm.promotype
                                    AND ps.sheetname = pm.sheetname
                WHERE ps.storecode = $1
                  AND pm.c9 = $2
                  AND pm.startdate <= CURRENT_DATE
                  AND pm.enddate >= CURRENT_DATE
                  AND (pm.writemade IS NULL OR pm.writemade = '' OR pm.writemade != 'deleted')
                  AND (ps.writemade IS NULL OR ps.writemade != 'deleted')
                  AND ps.promotype = ANY($3::text[])
            `;
            
            let storePromoParams = [targetStoreCode, sku.trim(), allPromoTypes];
            
            // Add access condition if not default
            if (accessCondition.condition !== '1=1') {
                // Replace $1, $2, $3 in accessCondition with $4, $5, etc.
                const adjustedCondition = accessCondition.condition.replace(/\$(\d+)/g, (match, num) => {
                    return `$${parseInt(num) + 3}`;
                });
                storePromoQuery += ` AND ${adjustedCondition}`;
                storePromoParams = [...storePromoParams, ...accessCondition.params];
            }
            
            console.log('📊 Store promo query:', storePromoQuery);
            console.log('📊 Store promo params:', storePromoParams);
            
            const storePromoResult = await pool.query(storePromoQuery, storePromoParams);
            
            storeFilteredPromoTypes = storePromoResult.rows.map(row => row.promotype);
            console.log(`   After store filter: ${storeFilteredPromoTypes.length} promo types`);
        }

        // ===== APPLY PIACONTROL RULES (PER SKU) =====
        let visiblePromoTypes = storeFilteredPromoTypes;
        if (piaControlRules && piaControlRules.length > 0 && visiblePromoTypes.length > 0) {
            visiblePromoTypes = await applyPiaControlRules(sku.trim(), visiblePromoTypes, piaControlRules);
        }

        return res.json({
            success: true,
            found: true,
            data: {
                c9: productResult.rows[0].c9,
                c10: productResult.rows[0].description || "",
                c11: productResult.rows[0].brand || "",
                c16: productResult.rows[0].c16 ? parseFloat(productResult.rows[0].c16) : null,
                c221: productResult.rows[0].c221 || "",
                freedisplay: productResult.rows[0].freedisplay || "",
                startdate: productResult.rows[0].startdate,
                enddate: productResult.rows[0].enddate,
                c215: productResult.rows[0].c215,
                c238: productResult.rows[0].c238
            },
            availablePromoTypes: visiblePromoTypes,
            filteredBy: targetStoreCode ? `Store: ${targetStoreCode}` : 'All stores',
            deptType: userInfo ? ((userInfo.deptx || "").trim().toLowerCase() === 'store' ? 'Store' : userInfo.deptx) : null,
            expiredMessage: expiredMessage
        });
        
    } catch (error) {
        console.error("❌ ERROR:", error);
        return res.status(500).json({ success: false, message: "Server error: " + error.message, data: null, availablePromoTypes: [] });
    }
});

// ========== GET SKU LIST FOR SEARCH COMBOBOX ==========
router.get("/get-sku-list", async (req, res) => {
    try {
        const { storeCode } = req.query;
        
        // Type validation for storeCode
        if (!storeCode || typeof storeCode !== 'string' || storeCode.trim() === '') {
            return res.json({ 
                success: false, 
                message: "Valid store code required",
                skuList: [] 
            });
        }

        const query = `
            SELECT DISTINCT 
                pm.c9 as sku,
                pm.c10 as displayfield
            FROM piamaintbl pm
            INNER JOIN piastorecode ps ON 
                CAST(ps.promono AS TEXT) = pm.promono
                AND ps.promotype = pm.promotype
                AND ps.sheetname = pm.sheetname
            WHERE ps.storecode = $1
              AND pm.promotype IS NOT NULL 
              AND pm.promotype != ''
              AND (ps.writemade IS NULL OR ps.writemade != 'deleted')
              AND (pm.writemade IS NULL OR pm.writemade = '' OR pm.writemade != 'deleted')
            ORDER BY pm.c10
        `;
        
        const result = await pool.query(query, [storeCode.trim()]);
        
        const skuList = result.rows.map(row => ({
            sku: row.sku,
            displayfield: row.displayfield
        }));

        console.log(`📋 SKU List for store ${storeCode}: ${skuList.length} items (ALL SKUS - no date filter)`);

        return res.json({
            success: true,
            skuList: skuList
        });

    } catch (error) {
        console.error("❌ ERROR in get-sku-list:", error);
        return res.status(500).json({ 
            success: false, 
            message: "Server error",
            skuList: [] 
        });
    }
});

export default router;