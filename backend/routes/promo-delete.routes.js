import express from "express";
import db from "../utils/database.js";
import { sendPromoDeactivateEmail, sendPromoAllDeactivateEmail } from "../utils/email.js";

const router = express.Router();

// ===== GET PROMO TYPES (from PIASETUP based on user email) =====
router.get("/promo-types", async (req, res) => {
    try {
        const { email } = req.query;
        
        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }
        
        const query = `
            SELECT DISTINCT promotype 
            FROM piasetup 
            WHERE useremail = $1 
            AND promotype IS NOT NULL 
            AND promotype != ''
            ORDER BY promotype
        `;
        
        const result = await db.query(query, [email]);
        
        const options = result.rows.map(row => ({
            value: row.promotype,
            label: row.promotype
        }));
        
        res.json({
            success: true,
            count: options.length,
            options: options
        });
        
    } catch (error) {
        console.error("❌ Error fetching promo types:", error.message);
        res.status(500).json({
            success: false,
            message: "Error fetching promo types"
        });
    }
});

// ===== GET SHEETNAMES (filtered by user email + promo type) =====
router.get("/sheetnames", async (req, res) => {
    try {
        const { email, promotype } = req.query;
        
        if (!email || !promotype) {
            return res.status(400).json({
                success: false,
                message: "Email and promotype are required"
            });
        }
        
        const query = `
            SELECT DISTINCT sheetname 
            FROM piasetup 
            WHERE useremail = $1 
            AND promotype = $2
            AND sheetname IS NOT NULL 
            AND sheetname != ''
            ORDER BY sheetname
        `;
        
        const result = await db.query(query, [email, promotype]);
        
        const options = result.rows.map(row => ({
            value: row.sheetname,
            label: row.sheetname
        }));
        
        res.json({
            success: true,
            count: options.length,
            options: options
        });
        
    } catch (error) {
        console.error("❌ Error fetching sheetnames:", error.message);
        res.status(500).json({
            success: false,
            message: "Error fetching sheetnames"
        });
    }
});

// ===== CHECK IF PROMO EXISTS (promono + promotype + sheetname) =====
router.post("/check-promo", async (req, res) => {
    try {
        const { promono, promotype, sheetname } = req.body;
        
        if (!promono || !promotype || !sheetname) {
            return res.status(400).json({
                success: false,
                message: "Promono, promotype, and sheetname are required"
            });
        }
        
        // Check in piamaintbl
        const mainQuery = `
            SELECT COUNT(*) as count 
            FROM piamaintbl 
            WHERE promono = $1 
            AND promotype = $2 
            AND sheetname = $3
            AND writemade != 'deleted'
        `;
        
        const mainResult = await db.query(mainQuery, [parseInt(promono), promotype, sheetname]);
        const mainCount = parseInt(mainResult.rows[0].count);
        
        // Check in piastorecode
        const storeQuery = `
            SELECT COUNT(*) as count 
            FROM piastorecode 
            WHERE promono = $1 
            AND promotype = $2 
            AND sheetname = $3
            AND (writemade IS NULL OR writemade != 'deleted')
        `;
        
        const storeResult = await db.query(storeQuery, [parseInt(promono), promotype, sheetname]);
        const storeCount = parseInt(storeResult.rows[0].count);
        
        const exists = mainCount > 0 || storeCount > 0;
        
        res.json({
            success: true,
            exists: exists,
            details: {
                piamaintbl: mainCount,
                piastorecode: storeCount
            }
        });
        
    } catch (error) {
        console.error("❌ Error checking promo:", error.message);
        res.status(500).json({
            success: false,
            message: "Error checking promo"
        });
    }
});

// ===== CHECK CLICK LIMIT (piadelete table) =====
router.get("/check-click-limit", async (req, res) => {
    try {
        const { email } = req.query;
        
        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }
        
        const today = new Date().toISOString().split('T')[0];
        
        const query = `
            SELECT countx 
            FROM piadelete 
            WHERE emailx = $1 
            AND datex = $2
        `;
        
        const result = await db.query(query, [email, today]);
        
        const currentCount = result.rows.length > 0 ? parseInt(result.rows[0].countx) : 0;
        const canClick = currentCount < 3;
        
        res.json({
            success: true,
            currentCount: currentCount,
            maxCount: 3,
            canClick: canClick,
            date: today
        });
        
    } catch (error) {
        console.error("❌ Error checking click limit:", error.message);
        res.status(500).json({
            success: false,
            message: "Error checking click limit"
        });
    }
});

// ===== INCREMENT CLICK COUNT (piadelete table) =====
router.post("/increment-click", async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }
        
        const today = new Date().toISOString().split('T')[0];
        
        const checkQuery = `
            SELECT id, countx 
            FROM piadelete 
            WHERE emailx = $1 
            AND datex = $2
        `;
        
        const checkResult = await db.query(checkQuery, [email, today]);
        
        if (checkResult.rows.length > 0) {
            const currentCount = parseInt(checkResult.rows[0].countx);
            const newCount = currentCount + 1;
            
            const updateQuery = `
                UPDATE piadelete 
                SET countx = $1 
                WHERE emailx = $2 
                AND datex = $3
                RETURNING *
            `;
            
            const updateResult = await db.query(updateQuery, [newCount, email, today]);
            
            res.json({
                success: true,
                message: "Click count incremented",
                data: updateResult.rows[0]
            });
            
        } else {
            const insertQuery = `
                INSERT INTO piadelete (emailx, countx, datex)
                VALUES ($1, $2, $3)
                RETURNING *
            `;
            
            const insertResult = await db.query(insertQuery, [email, 1, today]);
            
            res.json({
                success: true,
                message: "Click count initialized",
                data: insertResult.rows[0]
            });
        }
        
    } catch (error) {
        console.error("❌ Error incrementing click:", error.message);
        res.status(500).json({
            success: false,
            message: "Error incrementing click"
        });
    }
});

// ===== DEACTIVATE SINGLE PROMO =====
router.post("/deactivate", async (req, res) => {
    try {
        console.log('🔴 DEACTIVATE REQUEST:', req.body);
        
        const { promono, promotype, sheetname, email } = req.body;
        
        if (!promono || !promotype || !sheetname || !email) {
            console.error('❌ Missing required fields:', { promono, promotype, sheetname, email });
            return res.status(400).json({
                success: false,
                message: "Promono, promotype, sheetname, and email are required"
            });
        }
        
        console.log('✅ All required fields present');
        
        const today = new Date().toISOString().split('T')[0];
        const limitQuery = `
            SELECT countx 
            FROM piadelete 
            WHERE emailx = $1 
            AND datex = $2
        `;
        
        console.log('🔍 Checking click limit...');
        const limitResult = await db.query(limitQuery, [email, today]);
        const currentCount = limitResult.rows.length > 0 ? parseInt(limitResult.rows[0].countx) : 0;
        
        console.log('📊 Current click count:', currentCount);
        
        if (currentCount >= 3) {
            console.warn('⚠️ Click limit reached');
            return res.status(403).json({
                success: false,
                message: "Daily click limit reached (3 clicks per day)"
            });
        }
        
        console.log('🔄 Updating piamaintbl...');
        const updateQuery = `
            UPDATE piamaintbl 
            SET writemade = 'deleted', 
                writeremail = $1, 
                datemade = NOW()
            WHERE promono = $2 
            AND promotype = $3 
            AND sheetname = $4
            AND writemade != 'deleted'
        `;
        
        const result = await db.query(updateQuery, [email, parseInt(promono), promotype, sheetname]);
        console.log('✅ piamaintbl updated, rows affected:', result.rowCount);

        console.log('🔄 Updating piastorecode...');
        const storeUpdateQuery = `
            UPDATE piastorecode 
            SET writemade = 'deleted'
            WHERE promono = $1 
            AND promotype = $2 
            AND sheetname = $3
            AND (writemade IS NULL OR writemade != 'deleted')
        `;
        const storeResult = await db.query(storeUpdateQuery, [parseInt(promono), promotype, sheetname]);
        console.log('✅ piastorecode updated, rows affected:', storeResult.rowCount);
        
        // ===== FETCH UNIQUE STORE EMAILS FROM ACCESSTBL =====
        let storeEmails = [];
        try {
            console.log('📧 Fetching store emails...');
            const storeCodesQuery = `
                SELECT DISTINCT storecode 
                FROM piastorecode 
                WHERE promono = $1 
                AND promotype = $2 
                AND sheetname = $3
            `;
            const storeCodesResult = await db.query(storeCodesQuery, [parseInt(promono), promotype, sheetname]);
            const storeCodes = storeCodesResult.rows.map(row => row.storecode);
            
            console.log('🏪 Found storecodes:', storeCodes.length);
            
            if (storeCodes.length > 0) {
                const sanitizedCodes = storeCodes.filter(code => {
                    return code && 
                           typeof code === 'string' && 
                           code.trim().length > 0 &&
                           /^[a-zA-Z0-9_-]+$/.test(code);
                });
                
                console.log('✅ Sanitized storecodes:', sanitizedCodes.length);
                
                if (sanitizedCodes.length > 0 && sanitizedCodes.length <= 1000) {
                    const placeholders = sanitizedCodes.map((_, idx) => `$${idx + 1}`).join(',');
                    const emailQuery = `
                        SELECT DISTINCT "EmailAddress" 
                        FROM accesstbl 
                        WHERE "StoreCode" IN (${placeholders})
                        AND deptx = 'Store'
                        AND "EmailAddress" IS NOT NULL
                        AND "EmailAddress" != ''
                    `;
                    const emailResult = await db.query(emailQuery, sanitizedCodes);
                    storeEmails = emailResult.rows.map(row => row.EmailAddress).filter(e => e);
                    console.log('📧 Found store emails:', storeEmails.length);
                }
            }
        } catch (emailError) {
            console.error("❌ Error fetching store emails:", emailError.message);
            console.error("Stack:", emailError.stack);
        }
        
        // ===== SEND EMAIL NOTIFICATION (NON-BLOCKING) =====
        const allEmails = [email, ...storeEmails].filter(e => e);
        const uniqueEmails = [...new Set(allEmails)];
        const emailSubject = uniqueEmails.length > 0 ? uniqueEmails.join(';') : 'No emails found';
        
        console.log('📧 Email subject (user + store emails):', emailSubject);
        
        // Send email asynchronously without blocking the response
        setImmediate(() => {
            sendPromoDeactivateEmail(
                "RA-SEWIFlow.administrator@robinsonsappliances.com.ph",
                promono,
                promotype,
                sheetname,
                emailSubject
            )
                .then(() => console.log('📧 Deactivation email sent successfully'))
                .catch(err => console.error("❌ Email send failed (non-critical):", err.message));
        });
        
        console.log('✅ Sending success response...');
        res.json({
            success: true,
            message: "Promo deactivated successfully",
            rowsAffected: result.rowCount
        });
        
    } catch (error) {
        console.error("❌ CRITICAL ERROR in deactivate:", error.message);
        console.error("❌ Stack trace:", error.stack);
        res.status(500).json({
            success: false,
            message: "Error deactivating promo: " + error.message
        });
    }
});

// ===== ALL DEACTIVATE (bulk update based on date range) =====
router.post("/all-deactivate", async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }
        
        const today = new Date().toISOString().split('T')[0];
        const limitQuery = `
            SELECT countx 
            FROM piadelete 
            WHERE emailx = $1 
            AND datex = $2
        `;
        
        const limitResult = await db.query(limitQuery, [email, today]);
        const currentCount = limitResult.rows.length > 0 ? parseInt(limitResult.rows[0].countx) : 0;
        
        if (currentCount >= 3) {
            return res.status(403).json({
                success: false,
                message: "Daily click limit reached (3 clicks per day)"
            });
        }
        
        const updateQuery = `
            UPDATE piamaintbl 
            SET writemade = 'deleted', 
                datemade = NOW()
            WHERE writeremail = $1 
            AND writemade != 'deleted'
            AND startdate IS NOT NULL 
            AND enddate IS NOT NULL
            AND CURRENT_DATE BETWEEN startdate AND enddate
        `;
        
        const result = await db.query(updateQuery, [email]);

        // ===== UPDATE piastorecode writemade = 'deleted' =====
        const storeAllUpdateQuery = `
            UPDATE piastorecode ps
            SET writemade = 'deleted'
            FROM piamaintbl pm
            WHERE CAST(ps.promono AS TEXT) = pm.promono
              AND ps.promotype = pm.promotype
              AND ps.sheetname = pm.sheetname
              AND pm.writeremail = $1
              AND pm.writemade = 'deleted'
              AND pm.startdate IS NOT NULL
              AND pm.enddate IS NOT NULL
              AND CURRENT_DATE BETWEEN pm.startdate AND pm.enddate
              AND (ps.writemade IS NULL OR ps.writemade != 'deleted')
        `;
        await db.query(storeAllUpdateQuery, [email]);
        
        // ===== GET ALL DEACTIVATED PROMO DETAILS =====
        let promoNumbers = [];
        let promoTypes = [];
        let sheetnames = [];
        let allStoreCodes = [];
        
        try {
            // Get distinct promo details that were just deactivated
            const promoDetailsQuery = `
                SELECT DISTINCT promono, promotype, sheetname
                FROM piamaintbl 
                WHERE writeremail = $1 
                AND writemade = 'deleted'
                AND startdate IS NOT NULL 
                AND enddate IS NOT NULL
                AND CURRENT_DATE BETWEEN startdate AND enddate
            `;
            const promoDetailsResult = await db.query(promoDetailsQuery, [email]);
            
            promoNumbers = [...new Set(promoDetailsResult.rows.map(row => row.promono))];
            promoTypes = [...new Set(promoDetailsResult.rows.map(row => row.promotype))];
            sheetnames = [...new Set(promoDetailsResult.rows.map(row => row.sheetname))];
            
            console.log('📊 Deactivated promos:', { promoNumbers, promoTypes, sheetnames });
            
            // Get storecodes for EACH promo individually
            for (const row of promoDetailsResult.rows) {
                const storeCodesQuery = `
                    SELECT DISTINCT storecode 
                    FROM piastorecode 
                    WHERE promono = $1 
                    AND promotype = $2 
                    AND sheetname = $3
                `;
                const storeCodesResult = await db.query(storeCodesQuery, [row.promono, row.promotype, row.sheetname]);
                const codes = storeCodesResult.rows.map(r => r.storecode);
                allStoreCodes.push(...codes);
            }
            
            // Remove duplicates
            allStoreCodes = [...new Set(allStoreCodes)];
            console.log('🏪 Total unique storecodes:', allStoreCodes.length);
            
        } catch (detailsError) {
            console.error("❌ Error fetching promo details:", detailsError.message);
        }
        
        // ===== FETCH ALL UNIQUE STORE EMAILS =====
        let storeEmails = [];
        try {
            if (allStoreCodes.length > 0) {
                // Sanitize and validate storecodes
                const sanitizedCodes = allStoreCodes.filter(code => {
                    return code && 
                           typeof code === 'string' && 
                           code.trim().length > 0 &&
                           /^[a-zA-Z0-9_-]+$/.test(code);
                });
                
                if (sanitizedCodes.length > 0 && sanitizedCodes.length <= 1000) {
                    // Build query with fixed structure
                    const baseQuery = 'SELECT DISTINCT "EmailAddress" FROM accesstbl WHERE "StoreCode" = ANY($1) AND deptx = $2 AND "EmailAddress" IS NOT NULL AND "EmailAddress" != \'\'';                    
                    console.log('📧 Querying emails for storecodes:', sanitizedCodes.length);
                    const emailResult = await db.query(baseQuery, [sanitizedCodes, 'Store']);
                    storeEmails = emailResult.rows.map(row => row.EmailAddress).filter(e => e);
                    console.log('📧 Found store emails:', storeEmails.length);
                }
            } else {
                console.log('⚠️ No storecodes found, skipping email collection');
            }
        } catch (emailError) {
            console.error("❌ Error fetching store emails:", emailError.message);
        }
        
        // ===== SEND EMAIL NOTIFICATION (NON-BLOCKING) =====
        const allEmails = [email, ...storeEmails].filter(e => e);
        const uniqueEmails = [...new Set(allEmails)];
        const emailSubject = uniqueEmails.length > 0 ? uniqueEmails.join(';') : 'No emails found';
        
        console.log('📧 Email subject (all deactivate):', emailSubject);
        
        // Send email asynchronously without blocking the response
        setImmediate(() => {
            sendPromoAllDeactivateEmail(
                "RA-SEWIFlow.administrator@robinsonsappliances.com.ph",
                promoNumbers,
                promoTypes,
                sheetnames,
                emailSubject
            )
                .then(() => console.log('📧 All deactivate email sent successfully'))
                .catch(err => console.error("❌ Email send failed (non-critical):", err.message));
        });
        
        res.json({
            success: true,
            message: "All promos deactivated successfully",
            rowsAffected: result.rowCount,
            details: {
                promoNumbers: promoNumbers,
                promoTypes: promoTypes,
                sheetnames: sheetnames
            }
        });
        
    } catch (error) {
        console.error("❌ Error deactivating all promos:", error.message);
        res.status(500).json({
            success: false,
            message: "Error deactivating all promos"
        });
    }
});

export default router;
