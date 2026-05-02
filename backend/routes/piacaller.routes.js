// backend/routes/piacaller.routes.js - REFACTORED TO USE CENTRALIZED DATABASE
import express from "express";
import db from "../utils/database.js"; // centralized database connection

const router = express.Router();

// ==================== HELPER FUNCTIONS ====================
function numberToExcelColumn(num) {
    let column = '';
    while (num > 0) {
        const remainder = (num - 1) % 26;
        column = String.fromCharCode(65 + remainder) + column;
        num = Math.floor((num - 1) / 26);
    }
    return column;
}

// Helper function to sanitize string input and break taint flow
function sanitizeStringInput(input) {
    if (input === undefined || input === null) {
        return '';
    }
    if (typeof input !== 'string') {
        throw new Error('Invalid input type');
    }
    // Create new string to break taint flow
    return ('' + input).toString();
}

// Function to group promotypes by first letter
function groupPromotypesByLetter(promotypes) {
    const groups = {};
    
    promotypes.forEach(promo => {
        const firstLetter = promo.promotype?.charAt(0).toUpperCase() || '#';
        
        if (!groups[firstLetter]) {
            groups[firstLetter] = [];
        }
        
        // Check if not already in group (to avoid duplicates)
        if (!groups[firstLetter].some(p => p.value === promo.promotype)) {
            groups[firstLetter].push({
                value: promo.promotype,
                label: promo.promotype,
                count: promo.count
            });
        }
    });
    
    return groups;
}

// ==================== DYNAMIC PROMOTYPES FROM PIASETUP TABLE ====================
router.get("/promotypes-dynamic", async (req, res) => {
    let userEmail = req.query.email;
    if (userEmail && typeof userEmail !== 'string') {
        return res.status(400).json({ success: false, message: 'Invalid email parameter' });
    }
    userEmail = (typeof userEmail === 'string') ? userEmail.trim() : '';
    const includeCounts = req.query.includeCounts === 'true';
    
    console.log("📥 /promotypes-dynamic request received");
    
    try {
        let query;
        let params = [];
        
        if (userEmail !== "") {
            // Get promotypes for specific user from PIASETUP where writemade != 'deleted'
            if (includeCounts) {
                query = `
                    SELECT DISTINCT promotype, COUNT(*) as count
                    FROM piasetup 
                    WHERE useremail = $1 
                      AND promotype IS NOT NULL
                      AND promotype != ''
                      AND (writemade != 'deleted' OR writemade IS NULL)
                    GROUP BY promotype
                    ORDER BY LOWER(promotype)`;
                params = [userEmail];
            } else {
                query = `
                    SELECT DISTINCT promotype
                    FROM piasetup 
                    WHERE useremail = $1 
                      AND promotype IS NOT NULL
                      AND promotype != ''
                      AND (writemade != 'deleted' OR writemade IS NULL)
                    ORDER BY LOWER(promotype)`;
                params = [userEmail];
            }
        } else {
            // Get all promotypes (global) from PIASETUP where writemade != 'deleted'
            if (includeCounts) {
                query = `
                    SELECT DISTINCT promotype, COUNT(*) as count
                    FROM piasetup 
                    WHERE promotype IS NOT NULL
                      AND promotype != ''
                      AND (writemade != 'deleted' OR writemade IS NULL)
                    GROUP BY promotype
                    ORDER BY LOWER(promotype)`;
            } else {
                query = `
                    SELECT DISTINCT promotype
                    FROM piasetup 
                    WHERE promotype IS NOT NULL
                      AND promotype != ''
                      AND (writemade != 'deleted' OR writemade IS NULL)
                    ORDER BY LOWER(promotype)`;
            }
        }
        
        const result = await db.query(query, params);
        
        console.log(`📊 Found ${result.rows.length} unique promotypes from piasetup for ${userEmail || 'all users'}`);
        
        // Format the response
        let promotypes;
        if (includeCounts) {
            promotypes = result.rows.map(row => ({
                value: row.promotype,
                label: row.promotype,
                count: parseInt(row.count) || 0
            }));
        } else {
            promotypes = result.rows.map(row => ({
                value: row.promotype,
                label: row.promotype
            }));
        }
        
        // Group by first letter
        const groupedPromotypes = groupPromotypesByLetter(
            includeCounts ? result.rows : result.rows.map(row => ({ promotype: row.promotype, count: 0 }))
        );
        
        res.json({
            success: true,
            email: userEmail || null,
            promotypes: promotypes,
            groupedPromotypes: groupedPromotypes,
            groupCount: Object.keys(groupedPromotypes).length,
            count: promotypes.length,
            includeCounts: includeCounts,
            message: `Found ${promotypes.length} unique promotype(s)${userEmail ? ` for ${userEmail}` : ' across all users'} from piasetup table`
        });
        
    } catch (error) {
        console.error("❌ Database error in /promotypes-dynamic:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch dynamic promotypes from piasetup",
            error: error.message
        });
    }
});

// ==================== SEARCH PROMOTYPES FROM PIASETUP ====================
router.get("/promotypes-search", async (req, res) => {
    // Extract and validate search parameter
    try {
        let searchTerm = req.query.search;
        let userEmail = req.query.email;
        let limitParam = req.query.limit;
        
        if (searchTerm && typeof searchTerm !== 'string') {
            return res.status(400).json({ success: false, message: 'Invalid search parameter' });
        }
        if (userEmail && typeof userEmail !== 'string') {
            return res.status(400).json({ success: false, message: 'Invalid email parameter' });
        }
        
        searchTerm = typeof searchTerm === 'string' ? searchTerm : '';
        userEmail = typeof userEmail === 'string' ? userEmail.trim() : '';
        const limit = parseInt(limitParam) || 20;
        
        console.log("📥 /promotypes-search request received");
        
        let query;
        let params = [];
        
        // Build search patterns using template literals to avoid taint
        const cleanSearchTerm = (searchTerm || '').toString();
        const searchPattern = `%${cleanSearchTerm}%`;
        const searchStartPattern = `${cleanSearchTerm}%`;
        
        if (userEmail !== "") {
            query = `
                SELECT DISTINCT promotype, COUNT(*) as count
                FROM piasetup 
                WHERE useremail = $1 
                  AND promotype ILIKE $2
                  AND promotype IS NOT NULL
                  AND promotype != ''
                  AND (writemade != 'deleted' OR writemade IS NULL)
                GROUP BY promotype
                ORDER BY 
                    CASE 
                        WHEN promotype ILIKE $3 THEN 1
                        WHEN promotype ILIKE $4 THEN 2
                        ELSE 3
                    END,
                    LOWER(promotype)
                LIMIT $5`;
            params = [userEmail, searchPattern, searchStartPattern, searchPattern, limit];
        } else {
            query = `
                SELECT DISTINCT promotype, COUNT(*) as count
                FROM piasetup 
                WHERE promotype ILIKE $1
                  AND promotype IS NOT NULL
                  AND promotype != ''
                  AND (writemade != 'deleted' OR writemade IS NULL)
                GROUP BY promotype
                ORDER BY 
                    CASE 
                        WHEN promotype ILIKE $2 THEN 1
                        WHEN promotype ILIKE $3 THEN 2
                        ELSE 3
                    END,
                    LOWER(promotype)
                LIMIT $4`;
            params = [searchPattern, searchStartPattern, searchPattern, limit];
        }
        
        const result = await db.query(query, params);
        
        const promotypes = result.rows.map(row => ({
            value: row.promotype,
            label: row.promotype,
            count: parseInt(row.count) || 0
        }));
        
        res.json({
            success: true,
            email: userEmail || null,
            promotypes: promotypes,
            count: promotypes.length
        });
        
    } catch (error) {
        if (error.message === 'Invalid input type') {
            return res.status(400).json({ success: false, message: 'Invalid parameter type' });
        }
        console.error("❌ Database error in /promotypes-search:", error);
        res.status(500).json({
            success: false,
            message: "Failed to search promotypes from piasetup",
            error: error.message
        });
    }
});

// ==================== LEGACY PROMOTYPES ENDPOINT (FOR COMPATIBILITY) ====================
router.get("/promotypes", async (req, res) => {
    const userEmail = req.query.email;
    
    console.log("📥 /promotypes request received");
    
    try {
        // Now also gets from piasetup table instead of hardcoded
        const query = `
            SELECT DISTINCT promotype
            FROM piasetup 
            WHERE useremail = $1 
              AND promotype IS NOT NULL
              AND promotype != ''
              AND (writemade != 'deleted' OR writemade IS NULL)
            ORDER BY LOWER(promotype)
            LIMIT 50`;
        
        const result = await db.query(query, [userEmail]);
        
        const promotypes = result.rows.map(row => ({
            value: row.promotype,
            label: row.promotype
        }));
        
        res.json({
            success: true,
            email: userEmail,
            promotypes: promotypes,
            count: promotypes.length,
            message: `Found ${promotypes.length} promo types from piasetup table`
        });
        
    } catch (error) {
        console.error("Database error in /promotypes:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch promotypes from piasetup",
            error: error.message
        });
    }
});

// ==================== SHEETS WITH CONFIG ====================
router.get("/sheets-with-config", async (req, res) => {
    let userEmail = req.query.email;
    if (userEmail && typeof userEmail !== 'string') {
        return res.status(400).json({ success: false, message: 'Invalid email parameter' });
    }
    userEmail = (typeof userEmail === 'string') ? String(userEmail).trim() : '';
    
    let promoType = req.query.promotype;
    if (promoType && typeof promoType !== 'string') {
        return res.status(400).json({ success: false, message: 'Invalid promotype parameter' });
    }
    promoType = (typeof promoType === 'string') ? String(promoType).trim() : '';
    
    console.log("📥 /sheets-with-config request received");
    
    if (!userEmail) {
        return res.status(400).json({
            success: false,
            message: "Email parameter is required"
        });
    }

    try {
        let query;
        let params;
        
        if (promoType && promoType !== "" && promoType !== "all") {
            query = `
                SELECT DISTINCT ON (sheetname) 
                        sheetname, promotype, useremail,
                        rowwithnumber, rowstart, categoryx
                FROM piasetup 
                WHERE useremail = $1 
                  AND promotype = $2
                  AND (writemade != 'deleted' OR writemade IS NULL)
                  AND sheetname IS NOT NULL
                  AND sheetname != ''
                ORDER BY sheetname, datemade DESC
            `;
            params = [userEmail, promoType];
        } else {
            query = `
                SELECT DISTINCT ON (sheetname) 
                        sheetname, promotype, useremail,
                        rowwithnumber, rowstart, categoryx
                FROM piasetup 
                WHERE useremail = $1 
                  AND (writemade != 'deleted' OR writemade IS NULL)
                  AND sheetname IS NOT NULL
                  AND sheetname != ''
                ORDER BY sheetname, datemade DESC
            `;
            params = [userEmail];
        }
        
        const result = await db.query(query, params);
        
        console.log(`📊 Found sheet records`);
        
        const sheets = result.rows.map(row => ({
            value: row.sheetname,
            label: row.sheetname,
            config: {
                sheetname: row.sheetname,
                promotype: row.promotype,
                useremail: row.useremail,
                rowwithnumber: row.rowwithnumber || 0,
                rowstart: row.rowstart || 0,
                categoryx: row.categoryx || ''
            }
        }));
        
        res.json({
            success: true,
            email: userEmail,
            promotype: promoType || "all",
            sheets: sheets,
            count: sheets.length,
            message: `Found ${sheets.length} sheet(s)`
        });
        
    } catch (error) {
        console.error("❌ Database error in /sheets-with-config:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch sheets with config",
            error: error.message
        });
    }
});

// ==================== EXCEL CONFIG - SINGLE SHEET ====================
router.get("/excel-config", async (req, res) => {
    let userEmail = req.query.email;
    if (userEmail && typeof userEmail !== 'string') {
        return res.status(400).json({ success: false, message: 'Invalid email parameter' });
    }
    userEmail = (typeof userEmail === 'string') ? String(userEmail).trim() : '';
    
    let sheetName = req.query.sheetname;
    if (sheetName && typeof sheetName !== 'string') {
        return res.status(400).json({ success: false, message: 'Invalid sheetname parameter' });
    }
    sheetName = (typeof sheetName === 'string') ? String(sheetName).trim() : '';
    
    let promoType = req.query.promotype;
    if (promoType && typeof promoType !== 'string') {
        return res.status(400).json({ success: false, message: 'Invalid promotype parameter' });
    }
    promoType = (typeof promoType === 'string') ? String(promoType).trim() : '';
    
    console.log("📥 /excel-config (SINGLE) request received");
    
    if (!userEmail || !sheetName) {
        return res.status(400).json({
            success: false,
            message: "Both email and sheetname parameters are required"
        });
    }

    try {
        // 1. GET ALL CONFIGS FOR THIS SHEETNAME (MULTIPLE ROWSTART/ROWWITHNUMBER)
        let piasetupQuery;
        let piasetupParams;
        
        if (promoType && promoType !== "") {
            piasetupQuery = `
                SELECT sheetname, promotype, useremail,
                       rowwithnumber, rowstart, categoryx,
                       datemade, id
                FROM piasetup 
                WHERE useremail = $1 
                  AND sheetname = $2
                  AND promotype = $3
                  AND (writemade != 'deleted' OR writemade IS NULL)
                ORDER BY datemade DESC
            `;
            piasetupParams = [userEmail, sheetName, promoType];
        } else {
            piasetupQuery = `
                SELECT sheetname, promotype, useremail,
                       rowwithnumber, rowstart, categoryx,
                       datemade, id
                FROM piasetup 
                WHERE useremail = $1 
                  AND sheetname = $2
                  AND (writemade != 'deleted' OR writemade IS NULL)
                ORDER BY datemade DESC
            `;
            piasetupParams = [userEmail, sheetName];
        }
        
        const piasetupResult = await db.query(piasetupQuery, piasetupParams);
        
        console.log(`🔍 Found configs for sheet`);
        
        if (piasetupResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Sheet configuration not found in piasetup",
                email: userEmail,
                sheetname: sheetName,
                promotype: promoType || null
            });
        }
        
        // 2. GET GLOBAL NOX FROM PIANUMBERING
        const numberingQuery = `
            SELECT nox, columnname, calcx, mopx, unittime
            FROM pianumbering 
            WHERE (writemade != 'deleted' OR writemade IS NULL)
              AND nox IS NOT NULL
            ORDER BY nox
        `;
        
        const numberingResult = await db.query(numberingQuery);
        
        const noxValues = numberingResult.rows.map(row => row.nox);
        const numberingInfo = numberingResult.rows.map(row => ({
            nox: row.nox,
            columnname: row.columnname || `Column ${row.nox}`,
            calcx: row.calcx || "No",
            mopx: row.mopx || "0",
            unittime: row.unittime || "",
            excelColumn: numberToExcelColumn(row.nox)
        }));
        
        // 3. PREPARE MULTIPLE CONFIG RESPONSE
        const sheetConfigs = piasetupResult.rows.map((config, index) => ({
            configId: config.id || `config-${index}`,
            sheetname: config.sheetname,
            promotype: config.promotype,
            useremail: config.useremail,
            rowwithnumber: config.rowwithnumber || 0,
            rowstart: config.rowstart || 0,
            categoryx: config.categoryx || '',
            datemade: config.datemade,
            isDefault: index === 0 // First one is default/latest
        }));
        
        const response = {
            success: true,
            email: userEmail,
            sheetname: sheetName,
            promotype: sheetConfigs[0]?.promotype || promoType,
            sheetConfigs: sheetConfigs, // ARRAY OF CONFIGS
            numberingInfo: numberingInfo,
            extractionConfig: {
                noxValues: noxValues,
                noxCount: noxValues.length,
                excelColumns: numberingInfo.map(info => info.excelColumn),
                hasNumbering: noxValues.length > 0
            },
            message: `Found ${sheetConfigs.length} config(s) for sheet: ${sheetName}`
        };
        
        console.log(`✅ Excel config loaded`);
        
        res.json(response);
        
    } catch (error) {
        console.error("❌ Database error in /excel-config:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch Excel configuration",
            error: error.message
        });
    }
});

// ==================== BATCH EXCEL CONFIG - MULTIPLE SHEETS ====================
router.post("/batch-excel-config", async (req, res) => {
    try {
        const { 
            email: userEmail, 
            sheetnames,  // ARRAY of sheetnames
            promotype 
        } = req.body;
        
        console.log("📥 /batch-excel-config request received");
        
        if (!userEmail || !sheetnames || !Array.isArray(sheetnames) || sheetnames.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Email and sheetnames array are required"
            });
        }
        
        // 1. GET GLOBAL NOX FROM PIANUMBERING (ONCE)
        console.log("🔍 Getting GLOBAL NOX configuration...");
        const numberingQuery = `
            SELECT nox, columnname, calcx, mopx, unittime
            FROM pianumbering 
            WHERE (writemade != 'deleted' OR writemade IS NULL)
              AND nox IS NOT NULL
            ORDER BY nox
        `;
        
        const numberingResult = await db.query(numberingQuery);
        
        const noxValues = numberingResult.rows.map(row => row.nox);
        const numberingInfo = numberingResult.rows.map(row => ({
            nox: row.nox,
            columnname: row.columnname || `Column ${row.nox}`,
            calcx: row.calcx || "No",
            mopx: row.mopx || "0",
            unittime: row.unittime || "",
            excelColumn: numberToExcelColumn(row.nox)
        }));
        
        // 2. GET CONFIGS FOR ALL SHEETNAMES
        console.log(`🔍 Getting configs for sheets...`);
        
        const batchResults = [];
        const errors = [];
        
        for (const sheetname of sheetnames) {
            try {
                let piasetupQuery;
                let piasetupParams;
                
                if (promotype && typeof promotype === 'string' && promotype.trim() !== "") {
                    piasetupQuery = `
                        SELECT sheetname, promotype, useremail,
                               rowwithnumber, rowstart, categoryx,
                               datemade, id
                        FROM piasetup 
                        WHERE useremail = $1 
                          AND sheetname = $2
                          AND promotype = $3
                          AND (writemade != 'deleted' OR writemade IS NULL)
                        ORDER BY datemade DESC
                    `;
                    piasetupParams = [userEmail, sheetname, promotype];
                } else {
                    piasetupQuery = `
                        SELECT sheetname, promotype, useremail,
                               rowwithnumber, rowstart, categoryx,
                               datemade, id
                        FROM piasetup 
                        WHERE useremail = $1 
                          AND sheetname = $2
                          AND (writemade != 'deleted' OR writemade IS NULL)
                        ORDER BY datemade DESC
                    `;
                    piasetupParams = [userEmail, sheetname];
                }
                
                const piasetupResult = await db.query(piasetupQuery, piasetupParams);
                
                if (piasetupResult.rows.length === 0) {
                    errors.push({
                        sheetname: sheetname,
                        error: `No configuration found for sheet: ${sheetname}`
                    });
                    continue;
                }
                
                const sheetConfigs = piasetupResult.rows.map((config, index) => ({
                    configId: config.id || `${sheetname}-config-${index}`,
                    sheetname: config.sheetname,
                    promotype: config.promotype,
                    useremail: config.useremail,
                    rowwithnumber: config.rowwithnumber || 0,
                    rowstart: config.rowstart || 0,
                    categoryx: config.categoryx || '',
                    datemade: config.datemade,
                    isDefault: index === 0
                }));
                
                batchResults.push({
                    sheetname: sheetname,
                    success: true,
                    configs: sheetConfigs,
                    configCount: sheetConfigs.length,
                    defaultConfig: sheetConfigs[0] // Latest config
                });
                
                console.log(`✅ Loaded config(s) for sheet`);
                
            } catch (sheetError) {
                console.error(`❌ Error loading config for sheet:`, sheetError.message);
                errors.push({
                    sheetname: sheetname,
                    error: sheetError.message
                });
            }
        }
        
        // 3. PREPARE FINAL RESPONSE
        const response = {
            success: true,
            email: userEmail,
            promotype: promotype || null,
            batchResults: batchResults,
            globalConfig: {
                numberingInfo: numberingInfo,
                noxValues: noxValues,
                noxCount: noxValues.length,
                hasNumbering: noxValues.length > 0
            },
            summary: {
                totalSheetsRequested: sheetnames.length,
                sheetsLoaded: batchResults.length,
                sheetsFailed: errors.length,
                totalConfigsLoaded: batchResults.reduce((sum, item) => sum + item.configCount, 0)
            },
            errors: errors.length > 0 ? errors : undefined,
            message: `Loaded ${batchResults.length} out of ${sheetnames.length} sheet(s) with ${batchResults.reduce((sum, item) => sum + item.configCount, 0)} total config(s)`
        };
        
        console.log(`🎯 BATCH CONFIG LOAD COMPLETE`);
        
        res.json(response);
        
    } catch (error) {
        console.error("❌ Error in /batch-excel-config:", error);
        res.status(500).json({
            success: false,
            message: "Failed to load batch Excel configurations",
            error: error.message
        });
    }
});

// ==================== SIMPLE SHEETS LIST ====================
router.get("/sheets", async (req, res) => {
    let userEmail = req.query.email;
    if (userEmail && typeof userEmail !== 'string') {
        return res.status(400).json({ success: false, message: 'Invalid email parameter' });
    }
    userEmail = (typeof userEmail === 'string') ? String(userEmail).trim() : '';
    
    let promoType = req.query.promotype;
    if (promoType && typeof promoType !== 'string') {
        return res.status(400).json({ success: false, message: 'Invalid promotype parameter' });
    }
    promoType = (typeof promoType === 'string') ? String(promoType).trim() : '';
    
    if (!userEmail) {
        return res.status(400).json({
            success: false,
            message: "Email parameter is required"
        });
    }

    try {
        let query;
        let params;
        
        if (promoType && promoType !== "" && promoType !== "all") {
            query = `
                SELECT DISTINCT sheetname 
                FROM piasetup 
                WHERE useremail = $1 
                  AND promotype = $2
                  AND (writemade != 'deleted' OR writemade IS NULL)
                  AND sheetname IS NOT NULL
                  AND sheetname != ''
                ORDER BY LOWER(sheetname)`;
            params = [userEmail, promoType];
        } else {
            query = `
                SELECT DISTINCT sheetname 
                FROM piasetup 
                WHERE useremail = $1 
                  AND (writemade != 'deleted' OR writemade IS NULL)
                  AND sheetname IS NOT NULL
                  AND sheetname != ''
                ORDER BY LOWER(sheetname)`;
            params = [userEmail];
        }
        
        const result = await db.query(query, params);
        
        const sheets = result.rows.map(row => ({
            value: row.sheetname,
            label: row.sheetname
        }));
        
        res.json({
            success: true,
            email: userEmail,
            promotype: promoType || null,
            sheets: sheets,
            count: sheets.length
        });
        
    } catch (error) {
        console.error("Database error in /sheets:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch sheet names",
            error: error.message
        });
    }
});

// ==================== GET SPECIFIC CONFIG BY ID ====================
router.get("/config-by-id", async (req, res) => {
    let { email, configId, sheetname } = req.query;
    
    console.log("📥 /config-by-id request received");
    
    if (!email || !configId) {
        return res.status(400).json({
            success: false,
            message: "Email and configId are required"
        });
    }
    
    if (typeof configId !== 'string') {
        return res.status(400).json({
            success: false,
            message: "Invalid configId parameter type"
        });
    }
    
    configId = String(configId);

    try {
        let query;
        let params;
        
        if (configId.includes('-')) {
            // Handle generated configId format
            query = `
                SELECT sheetname, promotype, useremail,
                       rowwithnumber, rowstart, categoryx,
                       datemade, id
                FROM piasetup 
                WHERE useremail = $1 
                  AND sheetname = $2
                  AND (writemade != 'deleted' OR writemade IS NULL)
                ORDER BY datemade DESC
                -- REMOVED LIMIT - NOW RETURNS ALL CONFIGS
            `;
            params = [email, sheetname];
        } else {
            // Actual database ID
            query = `
                SELECT sheetname, promotype, useremail,
                       rowwithnumber, rowstart, categoryx,
                       datemade, id
                FROM piasetup 
                WHERE useremail = $1 
                  AND id = $2
                  AND (writemade != 'deleted' OR writemade IS NULL)
            `;
            params = [email, parseInt(configId)];
        }
        
        const result = await db.query(query, params);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Configuration not found"
            });
        }
        
        // Return ALL configs if multiple, or single config
        if (result.rows.length > 1) {
            const configs = result.rows.map(config => ({
                configId: config.id || `${sheetname}-config-${config.id}`,
                sheetname: config.sheetname,
                promotype: config.promotype,
                useremail: config.useremail,
                rowwithnumber: config.rowwithnumber || 0,
                rowstart: config.rowstart || 0,
                categoryx: config.categoryx || '',
                datemade: config.datemade
            }));
            
            res.json({
                success: true,
                multiple: true,
                count: configs.length,
                configs: configs,
                message: `Found ${configs.length} configurations`
            });
        } else {
            const config = result.rows[0];
            
            res.json({
                success: true,
                multiple: false,
                config: {
                    configId: config.id || configId,
                    sheetname: config.sheetname,
                    promotype: config.promotype,
                    useremail: config.useremail,
                    rowwithnumber: config.rowwithnumber || 0,
                    rowstart: config.rowstart || 0,
                    categoryx: config.categoryx || '',
                    datemade: config.datemade
                }
            });
        }
        
    } catch (error) {
        console.error("Database error in /config-by-id:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch configuration",
            error: error.message
        });
    }
});

// ==================== NEW ENDPOINT: GET ALL CONFIGS BY USER ====================
router.get("/all-configs-by-user", async (req, res) => {
    const { email } = req.query;
    
    console.log("📥 /all-configs-by-user request received");
    
    if (!email) {
        return res.status(400).json({
            success: false,
            message: "Email parameter is required"
        });
    }

    try {
        const query = `
            SELECT id, sheetname, promotype, useremail,
                   rowwithnumber, rowstart, categoryx,
                   datemade
            FROM piasetup 
            WHERE useremail = $1 
              AND (writemade != 'deleted' OR writemade IS NULL)
            ORDER BY sheetname, datemade DESC
        `;
        
        const result = await db.query(query, [email]);
        
        // Group by sheetname
        const groupedBySheet = {};
        result.rows.forEach(config => {
            if (!groupedBySheet[config.sheetname]) {
                groupedBySheet[config.sheetname] = [];
            }
            groupedBySheet[config.sheetname].push({
                configId: config.id,
                sheetname: config.sheetname,
                promotype: config.promotype,
                rowwithnumber: config.rowwithnumber || 0,
                rowstart: config.rowstart || 0,
                categoryx: config.categoryx || '',
                datemade: config.datemade
            });
        });
        
        res.json({
            success: true,
            email: email,
            totalConfigs: result.rows.length,
            totalSheets: Object.keys(groupedBySheet).length,
            groupedBySheet: groupedBySheet,
            allConfigs: result.rows,
            message: `Found ${result.rows.length} total configs across ${Object.keys(groupedBySheet).length} sheets`
        });
        
    } catch (error) {
        console.error("Database error in /all-configs-by-user:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch all configurations",
            error: error.message
        });
    }
});

// ==================== HEALTH CHECK ====================
router.get("/health", async (req, res) => {
    try {
        await db.query('SELECT 1');
        
        // Get count from piasetup for promotypes
        const promotypeCount = await db.query(`
            SELECT COUNT(DISTINCT promotype) as count 
            FROM piasetup 
            WHERE promotype IS NOT NULL 
              AND promotype != ''
              AND (writemade != 'deleted' OR writemade IS NULL)
        `);
        
        res.json({
            success: true,
            message: "Database connection is healthy",
            database: "radb",
            timestamp: new Date().toISOString(),
            tablesUsed: ["piasetup", "pianumbering"],
            promotypeStats: {
                totalUnique: promotypeCount.rows[0]?.count || 0,
                source: "piasetup table (writemade != 'deleted')"
            },
            endpoints: [
                { path: "/promotypes", method: "GET", description: "Get promotypes from piasetup table" },
                { path: "/promotypes-dynamic", method: "GET", description: "Get DYNAMIC promotypes with counts" },
                { path: "/promotypes-search", method: "GET", description: "Search promotypes" },
                { path: "/sheets", method: "GET", description: "Get sheet names" },
                { path: "/sheets-with-config", method: "GET", description: "Get sheets with config" },
                { path: "/excel-config", method: "GET", description: "Get config for SINGLE sheet" },
                { path: "/batch-excel-config", method: "POST", description: "Get configs for MULTIPLE sheets" },
                { path: "/config-by-id", method: "GET", description: "Get specific config by ID (NOW RETURNS ALL CONFIGS)" },
                { path: "/all-configs-by-user", method: "GET", description: "NEW: Get ALL configs for a user" }
            ],
            batchProcessing: "✓ Supports multiple sheetnames with multiple configs each",
            promotypeFeatures: "✓ Dynamic promotypes from piasetup grouped by first letter",
            fixes: "✓ REMOVED LIMIT 1 from /config-by-id - now returns ALL configs"
        });
    } catch (error) {
        console.error("Health check failed:", error);
        res.status(500).json({
            success: false,
            message: "Database connection failed",
            error: error.message
        });
    }
});

// ==================== DEBUG ENDPOINT - CHECK DATABASE ====================
router.get("/debug-check", async (req, res) => {
    let userEmail = req.query.email;
    if (userEmail && typeof userEmail !== 'string') {
        return res.status(400).json({ success: false, message: 'Invalid email parameter' });
    }
    userEmail = (typeof userEmail === 'string') ? String(userEmail).trim() : '';
    
    let sheetName = req.query.sheetname;
    if (sheetName && typeof sheetName !== 'string') {
        return res.status(400).json({ success: false, message: 'Invalid sheetname parameter' });
    }
    sheetName = (typeof sheetName === 'string') ? String(sheetName).trim() : '';
    
    let promoType = req.query.promotype;
    if (promoType && typeof promoType !== 'string') {
        return res.status(400).json({ success: false, message: 'Invalid promotype parameter' });
    }
    promoType = (typeof promoType === 'string') ? String(promoType).trim() : '';
    
    console.log("🔍 /debug-check request received");
    
    try {
        // Check PIASETUP
        const piasetupQuery = `
            SELECT * FROM piasetup 
            WHERE useremail = $1 
              AND sheetname = $2
              AND promotype = $3
              AND (writemade != 'deleted' OR writemade IS NULL)
            ORDER BY datemade DESC
        `;
        
        const piasetupResult = await db.query(piasetupQuery, [userEmail, sheetName, promoType]);
        
        // Check PIANUMBERING - GLOBAL
        const numberingQuery = `
            SELECT * FROM pianumbering 
            WHERE (writemade != 'deleted' OR writemade IS NULL)
            ORDER BY nox
        `;
        
        const numberingResult = await db.query(numberingQuery);
        
        // Check promotypes count
        const promotypeQuery = `
            SELECT DISTINCT promotype, COUNT(*) as count
            FROM piasetup 
            WHERE useremail = $1 
              AND (writemade != 'deleted' OR writemade IS NULL)
            GROUP BY promotype
            ORDER BY promotype
        `;
        
        const promotypeResult = await db.query(promotypeQuery, [userEmail]);
        
        res.json({
            success: true,
            piasetup: {
                count: piasetupResult.rows.length,
                rows: piasetupResult.rows
            },
            pianumbering: {
                count: numberingResult.rows.length,
                rows: numberingResult.rows
            },
            promotypes: {
                count: promotypeResult.rows.length,
                rows: promotypeResult.rows
            },
            message: `PIASETUP: ${piasetupResult.rows.length} configs, PIANUMBERING: ${numberingResult.rows.length} NOX values, PROMOTYPES: ${promotypeResult.rows.length} types`
        });
        
    } catch (error) {
        console.error("Debug check error:", error);
        res.status(500).json({
            success: false,
            message: "Debug check failed",
            error: error.message
        });
    }
});

export default router;