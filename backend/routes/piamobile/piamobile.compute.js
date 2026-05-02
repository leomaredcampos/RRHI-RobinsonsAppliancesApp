import express from "express";
import { 
    pool,
    cleanNumber, 
    formatCurrency,
    getActivePiamaintblRow 
} from "./piamobile.helpers.js";
import { getBundleRows } from "./piamobile.mops.bundle.js";

const router = express.Router();

// Helper function to extract months from MOP string
function extractMonthsFromMOP(mopcall) {
    if (!mopcall) return 1;
    const match = mopcall.match(/(\d+)\s+mos/);
    return match ? parseInt(match[1]) : 1;
}

// Helper to determine if MOP is a Cash type (including variants like "Cash / Straight 2")
function isCashMOP(mopString) {
    if (!mopString) return false;
    return mopString.toLowerCase().startsWith('cash / straight');
}

// Helper to extract arrangex from Cash MOP (e.g., "Cash / Straight 2" -> 2)
function extractArrangexFromCashMOP(mopString) {
    if (!mopString) return 1;
    const match = mopString.match(/Cash\s*\/\s*Straight(?:\s+(\d+))?/i);
    return match && match[1] ? parseInt(match[1]) : 1;
}

// ==================== UPDATED: getFormulaMap with writemade != 'deleted' ====================
async function getFormulaMap() {
    const formulaMap = new Map();
    try {
        // ✅ DAGDAG: WHERE writemade != 'deleted'
        const result = await pool.query(`
            SELECT descx, operationx 
            FROM piaformula 
            WHERE descx IS NOT NULL 
              AND operationx IS NOT NULL 
              AND writemade != 'deleted'
        `);
        for (const row of result.rows) {
            formulaMap.set(row.descx.trim(), row.operationx.trim());
        }
        console.log(`   📋 Loaded ${formulaMap.size} formulas from piaformula`);
    } catch (err) {
        console.error('   Error loading piaformula:', err.message);
    }
    return formulaMap;
}
// ========================================================

// ==================== UPDATED: getActualMopName with writemade != 'deleted' ====================
// Helper to get actual MOP name for a trigger instruction using triggeredby2 + piainstruct
async function getActualMopName(inst, sourceRow) {
    // Only for trigger columns (mopx === 'mopx')
    if (inst.mopx !== 'mopx') return null;

    // If triggeredby2 is present and has a numeric value in sourceRow
    if (inst.triggeredby2 && sourceRow[inst.triggeredby2]) {
        const lookupValue = cleanNumber(sourceRow[inst.triggeredby2]);
        if (lookupValue > 0) {
            try {
                // STEP 1: Kunin ang mopmaster mula sa piainstruct (with writemade filter)
                const mopmasterQuery = `
                    SELECT mopmaster FROM piainstruct 
                    WHERE columnname = $1 AND writemade != 'deleted'
                `;
                const mopmasterResult = await pool.query(mopmasterQuery, [inst.triggeredby2]);
                
                if (mopmasterResult.rows.length === 0) {
                    console.log(`   ⚠️ No mopmaster found for column ${inst.triggeredby2}`);
                    return null;
                }
                
                const mopmaster = mopmasterResult.rows[0].mopmaster; // e.g., 'mopx' or 'mopy'
                
                // STEP 2: Gamitin ang mopmaster para i-query ang piamaintbl
                const query = `SELECT ${mopmaster} FROM piamaintbl WHERE ${inst.triggeredby2} = $1 LIMIT 1`;
                const result = await pool.query(query, [lookupValue]);
                
                if (result.rows.length > 0) {
                    return result.rows[0][mopmaster];
                }
            } catch (err) {
                console.error(`   Error in triggeredby2 lookup:`, err.message);
            }
        }
    }
    // Fallback to display_mopx from piaavailability join (with writemade filter)
    return inst.display_mopx || inst.mop_name;
}
// ========================================================

// ========== GET COMPUTATION (MAIN) ==========
router.post("/get-computation", async (req, res) => {
    try {
        const { sku, promotype, mopcall, c238, c215 } = req.body;
        
        if (!sku || typeof sku !== 'string' || !sku.trim()) {
            return res.json({ success: false, found: false, message: "SKU is required" });
        }
        
        if (!promotype || typeof promotype !== 'string' || !promotype.trim()) {
            return res.json({ success: false, found: false, message: "Promo type is required" });
        }
        
        if (!mopcall || typeof mopcall !== 'string' || !mopcall.trim()) {
            return res.json({ success: false, found: false, message: "MOP is required" });
        }
        
        if (c238 && typeof c238 !== 'string') {
            return res.json({ success: false, found: false, message: "Invalid c238 format" });
        }
        
        if (c215 && typeof c215 !== 'string') {
            return res.json({ success: false, found: false, message: "Invalid c215 format" });
        }
        
        console.log("\n🔍 COMPUTATION - SKU:", sku, "Promo:", promotype, "MOP:", mopcall);

        // Load formula map
        const formulaMap = await getFormulaMap();

        const months = extractMonthsFromMOP(mopcall);
        const hasMonthly = months > 1;
        
        let targetArrangex = 1;
        if (isCashMOP(mopcall)) {
            targetArrangex = extractArrangexFromCashMOP(mopcall);
            console.log(`   💰 Cash variant detected: arrangex = ${targetArrangex}`);
        }
        console.log(`   📅 Months: ${months}, hasMonthly: ${hasMonthly}`);

        // Get main row from piamaintbl
        let row = null;
        let piamaintblSheetname = '';
        
        if (promotype === 'Bundle' && c238) {
            const bundleQuery = `
                SELECT * FROM piamaintbl 
                WHERE c9 = $1 AND promotype = $2 AND c238 = $3
                AND startdate <= CURRENT_DATE AND enddate >= CURRENT_DATE
                AND (writemade IS NULL OR writemade = '' OR writemade != 'deleted')
                ORDER BY promox DESC LIMIT 1
            `;
            const result = await pool.query(bundleQuery, [sku.trim(), promotype.trim(), c238]);
            row = result.rows[0] || null;
            piamaintblSheetname = row?.sheetname || '';
        } else {
            const regularQuery = `
                SELECT * FROM piamaintbl 
                WHERE c9 = $1 AND promotype = $2
                AND startdate <= CURRENT_DATE AND enddate >= CURRENT_DATE
                AND (writemade IS NULL OR writemade = '' OR writemade != 'deleted')
                ORDER BY promox DESC LIMIT 1
            `;
            const result = await pool.query(regularQuery, [sku.trim(), promotype.trim()]);
            row = result.rows[0] || null;
            piamaintblSheetname = row?.sheetname || '';
        }

        if (!row) {
            return res.json({ success: false, found: false, message: "No active promotion found" });
        }

        console.log(`   📋 Sheetname: ${piamaintblSheetname}`);

        // ===== CHECK AVAILABLE MOPS =====
        // First, get all columns with positive values (existing)
        const allColumnsWithValues = [];
        for (const [colName, value] of Object.entries(row)) {
            if (!colName.startsWith('c')) continue;
            if (cleanNumber(value) > 0) {
                allColumnsWithValues.push(colName);
            }
        }

        // ----- UPDATED: Fetch all trigger columns from piaparticipated (excluding deleted) -----
        const allTriggerColumnsQuery = `
            SELECT 
                p.columnname,
                p.triggeredby2,
                p.mopx,
                a.mopx AS display_mopx,
                a.mopx AS mop_name
            FROM piaparticipated p
            LEFT JOIN piaavailability a 
                ON a.columnname = p.triggeredby 
                AND a.purposex = 'month indicator' 
                AND a.writemade != 'deleted'   -- ✅ DAGDAG: exclude deleted availability records
            WHERE p.mopx = 'mopx'
              AND p.writemade != 'deleted'      -- ✅ DAGDAG: exclude deleted participated records
        `;
        const allTriggerResult = await pool.query(allTriggerColumnsQuery);
        // -----

        // Build availableMOPs set
        const availableMOPs = new Set();
        // Cash / Straight and all variants are ALWAYS available
        availableMOPs.add('Cash / Straight');
        for (let i = 1; i <= 5; i++) {
            availableMOPs.add(`Cash / Straight ${i}`);
        }
        console.log(`   💰 Cash / Straight and all variants are always available`);

        // 1. Add MOPs from columns that have positive values (existing logic)
        // ✅ UPDATED: piaparticipated query with writemade filter
        const allInstQuery = `
            SELECT 
                p.columnname,
                p.descx,
                p.triggeredby,
                p.triggeredby2,
                p.mopx,
                p.arrangex,
                p.sheetname,
                p.conditionx,
                a.mopx AS display_mopx,
                a.mopx AS mop_name
            FROM piaparticipated p
            LEFT JOIN piaavailability a 
                ON a.columnname = p.triggeredby 
                AND a.purposex = 'month indicator' 
                AND a.writemade != 'deleted'   -- ✅ DAGDAG: exclude deleted availability
            WHERE p.columnname = ANY($1::text[])
              AND p.writemade != 'deleted'      -- ✅ DAGDAG: exclude deleted participated
        `;
        const allInstResult = await pool.query(allInstQuery, [allColumnsWithValues]);

        for (const inst of allInstResult.rows) {
            if (inst.mopx === 'mopx') {
                const actualMopName = await getActualMopName(inst, row);
                if (actualMopName) {
                    availableMOPs.add(actualMopName);
                    console.log(`   🎯 Trigger column ${inst.columnname} (value > 0) enables MOP: ${actualMopName}`);
                }
            }
        }

        // 2. Add MOPs from trigger columns that have zero value but triggeredby2 > 0
        for (const inst of allTriggerResult.rows) {
            // Skip if already added
            const tempActual = await getActualMopName(inst, row);
            if (tempActual && availableMOPs.has(tempActual)) continue;

            // Check if triggeredby2 exists and its value > 0
            if (inst.triggeredby2 && row[inst.triggeredby2]) {
                const val = cleanNumber(row[inst.triggeredby2]);
                if (val > 0) {
                    const actualMopName = await getActualMopName(inst, row);
                    if (actualMopName) {
                        availableMOPs.add(actualMopName);
                        console.log(`   🎯 Trigger column ${inst.columnname} (via triggeredby2=${inst.triggeredby2}=${val}) enables MOP: ${actualMopName}`);
                    }
                }
            }
        }

        console.log(`   📋 Available MOPs:`, Array.from(availableMOPs));

        // If requested MOP is not available, return error
        if (!availableMOPs.has(mopcall) && !isCashMOP(mopcall)) {
            return res.json({ 
                success: false, 
                found: false, 
                message: `MOP "${mopcall}" not available for this product` 
            });
        }
        // ===== END MOP AVAILABILITY CHECK =====

        // ===== FETCH ALL INSTRUCTIONS AGAIN =====
        let allInstructions = allInstResult.rows;
        let relevantInstructions = [];

        for (const inst of allInstructions) {
            const colName = inst.columnname;
            const numericValue = cleanNumber(row[colName]);
            const arrangeValue = parseInt(inst.arrangex) || 0;
            const piaparticipatedSheetname = inst.sheetname || '';

            // Determine actual MOP name for this instruction (if it's a trigger)
            let instructionMopName = null;
            if (inst.mopx === 'mopx') {
                instructionMopName = await getActualMopName(inst, row);
            } else {
                // For non-trigger, use display_mopx, or fallback to mopx (which is the actual MOP name), or mop_name
                instructionMopName = inst.display_mopx || inst.mopx || inst.mop_name;
            }

            // ===== CHECK IF THIS INSTRUCTION SHOULD BE INCLUDED FOR THE CURRENT MOP =====
            let include = false;

            // CASE 1: conditionx = 'All' — always include regardless of MOP
            if (inst.conditionx && inst.conditionx.toString().trim().toLowerCase() === 'all') {
                include = true;
                console.log(`   ✅ Including ${colName} because conditionx = 'All'`);
            }
            // CASE 2: Cash MOP requested
            else if (isCashMOP(mopcall)) {
                if (isCashMOP(instructionMopName)) {
                    // Apply Cash inclusion logic (using targetArrangex)
                    if (targetArrangex === 1) {
                        include = (numericValue > 0) 
                                || (numericValue === 0 && arrangeValue === 1)
                                || (numericValue === 0 && arrangeValue > 1 
                                    && piamaintblSheetname === piaparticipatedSheetname);
                    } else {
                        include = (arrangeValue === targetArrangex) && 
                                 ((numericValue > 0) 
                                  || (numericValue === 0 && arrangeValue === 1)
                                  || (numericValue === 0 && arrangeValue > 1 
                                      && piamaintblSheetname === piaparticipatedSheetname));
                    }
                    if (include) {
                        console.log(`   ✅ Including Cash ${colName} for ${mopcall} (value=${numericValue}, arrange=${arrangeValue})`);
                    }
                }
            }
            // CASE 3: Non-Cash MOP requested
            else {
                if (instructionMopName === mopcall) {
                    include = numericValue > 0;
                    if (include) {
                        console.log(`   ✅ Including ${colName} for MOP ${mopcall} (value=${numericValue})`);
                    }
                }
            }

            if (!include) continue;

            // ===== TRIGGER CHECK (using triggeredby, with sheetname bypass) =====
            if (inst.triggeredby && inst.triggeredby !== colName) {
                if (piaparticipatedSheetname) {
                    console.log(`   ✅ Sheetname found - bypassing trigger for ${colName}`);
                } else {
                    const triggerVal = cleanNumber(row[inst.triggeredby]);
                    if (triggerVal <= 0) {
                        console.log(`   ⏭️ Skipping ${colName} - trigger zero, no sheetname`);
                        continue;
                    }
                }
            }

            relevantInstructions.push(inst);
        }

        // Remove duplicates (same column)
        const uniqueMap = new Map();
        relevantInstructions.forEach(inst => uniqueMap.set(inst.columnname, inst));
        const uniqueInstructions = Array.from(uniqueMap.values());

        console.log(`   🎯 After filtering: ${uniqueInstructions.length} instructions remain`);

        // ===== GROUP ADJUSTMENTS BY ARRANGEX =====
        const adjustmentsByArrangex = new Map();
        
        for (const inst of uniqueInstructions) {
            // For trigger columns, we need to decide whether to include them in adjustments
            if (inst.mopx === 'mopx') {
                // Determine actual MOP name for this trigger instruction
                const actualInstMopName = await getActualMopName(inst, row);
                const conditionAll = inst.conditionx && inst.conditionx.toString().trim().toLowerCase() === 'all';
                const matchesRequested = actualInstMopName === mopcall;

                // Include if conditionx='All' OR it matches the requested MOP
                if (!conditionAll && !matchesRequested) {
                    console.log(`   ⏭️ Skipping trigger column ${inst.columnname} from adjustments (mopx is "mopx", not relevant for ${mopcall})`);
                    continue;
                }
                if (matchesRequested) {
                    console.log(`   🔧 Trigger column ${inst.columnname} matches requested MOP "${mopcall}"`);
                }
                // If conditionAll, we proceed normally (handled below)
            }

            const value = cleanNumber(row[inst.columnname]);
            if (value === 0) continue;

            // Determine arrange value: if conditionx='All', use targetArrangex, else use original arrangex
            let arrangeValue = parseInt(inst.arrangex) || 0;
            if (inst.conditionx && inst.conditionx.toString().trim().toLowerCase() === 'all') {
                arrangeValue = targetArrangex;
                console.log(`   🔧 conditionx='All' - using target arrangex ${targetArrangex} instead of original ${inst.arrangex}`);
            }
            
            // Get the descriptive name: use descx if available, otherwise fallback to columnname
            const adjName = inst.descx || inst.columnname;
            
            // **NEW CHECK**: Only create adjustment if adjName exists in formulaMap
            if (!formulaMap.has(adjName)) {
                console.log(`   ⏭️ Skipping adjustment for ${inst.columnname} (descx="${adjName}") because not found in piaformula`);
                continue;
            }

            // Get operation from piaformula
            const calcType = formulaMap.get(adjName);

            if (!adjustmentsByArrangex.has(arrangeValue)) {
                adjustmentsByArrangex.set(arrangeValue, new Map());
            }
            
            const descMap = adjustmentsByArrangex.get(arrangeValue);

            if (descMap.has(adjName)) {
                const existing = descMap.get(adjName);
                existing.amountx += value;
                existing.formatted = formatCurrency(existing.amountx);
                console.log(`   🔄 Arrangex ${arrangeValue}: ${calcType} ${adjName} += ${value} → total ${existing.amountx}`);
            } else {
                descMap.set(adjName, {
                    adjustmentx: adjName,
                    amountx: value,
                    formatted: formatCurrency(value),
                    calcx: calcType
                });
                console.log(`   ✅ Arrangex ${arrangeValue}: ${calcType} ${adjName} = ${value} (new)`);
            }
        }

        // ===== BUILD RESPONSE WITH DEFAULT VALUES =====
        const srp = cleanNumber(row.c13);
        
        const adjustments = [];
        const totalsByArrangex = new Map();
        const netSaveByArrangex = new Map();
        const payOnlyByArrangex = new Map();
        const monthlyByArrangex = new Map();

        if (adjustmentsByArrangex.size === 0) {
            console.log(`   ℹ️ No adjustments found for arrangex ${targetArrangex}, using default values (PayOnly = SRP)`);
            totalsByArrangex.set(targetArrangex, { subtract: 0, add: 0 });
            netSaveByArrangex.set(targetArrangex, 0);
            payOnlyByArrangex.set(targetArrangex, srp);
            monthlyByArrangex.set(targetArrangex, srp / months);
        } else {
            for (const [arrangeValue, descMap] of adjustmentsByArrangex) {
                let subtract = 0;
                let add = 0;
                
                for (const adjustment of descMap.values()) {
                    adjustments.push({
                        ...adjustment,
                        arrangex: arrangeValue
                    });
                    
                    if (adjustment.calcx === 'Add') {
                        add += adjustment.amountx;
                    } else {
                        subtract += adjustment.amountx;
                    }
                }
                
                totalsByArrangex.set(arrangeValue, { subtract, add });
                
                const netSave = subtract - add;
                netSaveByArrangex.set(arrangeValue, netSave);
                
                const payOnly = srp - netSave;
                payOnlyByArrangex.set(arrangeValue, payOnly);
                
                const monthly = payOnly / months;
                monthlyByArrangex.set(arrangeValue, monthly);
            }
        }

        console.log(`\n📊 RESULTS for "${mopcall}" (arrangex ${targetArrangex}):`);
        for (const [arr, { subtract, add }] of totalsByArrangex) {
            const netSave = netSaveByArrangex.get(arr);
            const payOnly = payOnlyByArrangex.get(arr);
            const monthly = monthlyByArrangex.get(arr);
            console.log(`   Arrangex ${arr}: Subtract=₱${subtract}, Add=₱${add}, NetSave=₱${netSave}, PayOnly=₱${payOnly}, Monthly=₱${monthly}`);
        }

        return res.json({
            success: true,
            found: true,
            data: {
                product: {
                    sku: row.c9,
                    description: row.c10 || '',
                    brand: row.c11 || '',
                    freedisplay: row.freedisplay || '',
                    c238: row.c238,
                    c215: row.c215,
                    sheetname: row.sheetname || ''
                },
                adjustments,
                calculations: {
                    srp,
                    months,
                    hasMonthly,
                    totalsByArrangex: Object.fromEntries(totalsByArrangex),
                    netSaveByArrangex: Object.fromEntries(netSaveByArrangex),
                    payOnlyByArrangex: Object.fromEntries(payOnlyByArrangex),
                    monthlyByArrangex: Object.fromEntries(monthlyByArrangex)
                }
            }
        });

    } catch (error) {
        console.error("❌ COMPUTATION ERROR:", error);
        return res.status(500).json({ success: false, message: error.message });
    }
});

// ========== GET BUNDLE COMPUTATION (FIXED – SEPARATE CHILD & PARENT, THEN SUM) ==========
router.post("/get-bundle-computation", async (req, res) => {
    try {
        const { sku, promotype, mopcall, c238, c215 } = req.body;
        
        if (!sku || typeof sku !== 'string' || !sku.trim()) {
            return res.json({ success: false, message: "SKU is required" });
        }
        
        if (!promotype || typeof promotype !== 'string' || !promotype.trim()) {
            return res.json({ success: false, message: "Promo type is required" });
        }
        
        if (!mopcall || typeof mopcall !== 'string' || !mopcall.trim()) {
            return res.json({ success: false, message: "MOP is required" });
        }
        
        if (!c238 || typeof c238 !== 'string' || !c238.trim()) {
            return res.json({ success: false, message: "C238 is required" });
        }
        
        if (!c215 || typeof c215 !== 'string' || !c215.trim()) {
            return res.json({ success: false, message: "C215 is required" });
        }

        console.log(`\n🔍 GET BUNDLE COMPUTATION - Parent SKU: ${sku}, Promo: ${promotype}, MOP: ${mopcall}`);

        // Load formula map
        const formulaMap = await getFormulaMap();

        const months = extractMonthsFromMOP(mopcall);
        const hasMonthly = months > 1;
        
        let targetArrangex = 1;
        if (isCashMOP(mopcall)) {
            targetArrangex = extractArrangexFromCashMOP(mopcall);
            console.log(`   💰 Cash variant detected: arrangex = ${targetArrangex}`);
        }
        console.log(`   📅 Months: ${months}, hasMonthly: ${hasMonthly}`);

        // Get both parent and child rows
        const { row: childRow, parentRow } = await getBundleRows(sku, promotype, c215);
        if (!childRow) {
            return res.json({ success: false, found: false, message: "No active bundle item found" });
        }

        const piamaintblSheetname = childRow?.sheetname || parentRow?.sheetname || '';
        console.log("   ✅ Bundle child row found. c9 =", childRow.c9, "c13 =", childRow.c13);
        if (parentRow) {
            console.log("   ✅ Bundle parent row found. c9 =", parentRow.c9, "c13 =", parentRow.c13);
        }
        console.log(`   📋 Sheetname: ${piamaintblSheetname}`);

        // ===== CHECK AVAILABLE MOPS =====
        const childColumnsWithValue = [];
        for (const [colName, value] of Object.entries(childRow)) {
            if (!colName.startsWith('c')) continue;
            if (cleanNumber(value) > 0) {
                childColumnsWithValue.push(colName);
            }
        }

        const parentColumnsWithValue = [];
        if (parentRow) {
            for (const [colName, value] of Object.entries(parentRow)) {
                if (!colName.startsWith('c')) continue;
                if (cleanNumber(value) > 0) {
                    parentColumnsWithValue.push(colName);
                }
            }
        }

        const allColumnsWithValue = [...childColumnsWithValue, ...parentColumnsWithValue];

        // ----- UPDATED: Fetch all trigger columns from piaparticipated (excluding deleted) -----
        const allTriggerColumnsQuery = `
            SELECT 
                p.columnname,
                p.triggeredby2,
                p.mopx,
                a.mopx AS display_mopx,
                a.mopx AS mop_name
            FROM piaparticipated p
            LEFT JOIN piaavailability a 
                ON a.columnname = p.triggeredby 
                AND a.purposex = 'month indicator' 
                AND a.writemade != 'deleted'   -- ✅ DAGDAG: exclude deleted availability
            WHERE p.mopx = 'mopx'
              AND p.writemade != 'deleted'      -- ✅ DAGDAG: exclude deleted participated
        `;
        const allTriggerResult = await pool.query(allTriggerColumnsQuery);
        // -----

        // Build availableMOPs set
        const availableMOPs = new Set();
        availableMOPs.add('Cash / Straight');
        for (let i = 1; i <= 5; i++) {
            availableMOPs.add(`Cash / Straight ${i}`);
        }
        console.log(`   💰 Cash / Straight and all variants are always available`);

        // 1. Add MOPs from columns that have positive values
        // ✅ UPDATED: piaparticipated query with writemade filter
        const allInstQuery = `
            SELECT 
                p.columnname,
                p.descx,
                p.triggeredby,
                p.triggeredby2,
                p.mopx,
                p.arrangex,
                p.sheetname,
                p.conditionx,
                a.mopx AS display_mopx,
                a.mopx AS mop_name
            FROM piaparticipated p
            LEFT JOIN piaavailability a 
                ON a.columnname = p.triggeredby 
                AND a.purposex = 'month indicator' 
                AND a.writemade != 'deleted'   -- ✅ DAGDAG: exclude deleted availability
            WHERE p.columnname = ANY($1::text[])
              AND p.writemade != 'deleted'      -- ✅ DAGDAG: exclude deleted participated
        `;
        const allInstResult = await pool.query(allInstQuery, [allColumnsWithValue]);

        // Process trigger instructions from columns with positive values - OR condition: check BOTH child and parent
        for (const inst of allInstResult.rows) {
            if (inst.mopx === 'mopx') {
                // Check child
                if (childColumnsWithValue.includes(inst.columnname)) {
                    const actualMopName = await getActualMopName(inst, childRow);
                    if (actualMopName) {
                        availableMOPs.add(actualMopName);
                        console.log(`   🎯 Trigger column ${inst.columnname} (CHILD, value > 0) enables MOP: ${actualMopName}`);
                    }
                }
                // Check parent (kahit may child, icheck pa rin ang parent)
                if (parentColumnsWithValue.includes(inst.columnname)) {
                    const actualMopName = await getActualMopName(inst, parentRow);
                    if (actualMopName) {
                        availableMOPs.add(actualMopName);
                        console.log(`   🎯 Trigger column ${inst.columnname} (PARENT, value > 0) enables MOP: ${actualMopName}`);
                    }
                }
            }
        }

        // 2. Add MOPs from trigger columns that have zero value but triggeredby2 > 0
        // We need to check both child and parent rows for each trigger column
        for (const inst of allTriggerResult.rows) {
            // Check child row
            if (childRow[inst.columnname] !== undefined) {
                const tempActual = await getActualMopName(inst, childRow);
                if (tempActual && availableMOPs.has(tempActual)) continue;
                if (inst.triggeredby2 && childRow[inst.triggeredby2]) {
                    const val = cleanNumber(childRow[inst.triggeredby2]);
                    if (val > 0) {
                        const actualMopName = await getActualMopName(inst, childRow);
                        if (actualMopName) {
                            availableMOPs.add(actualMopName);
                            console.log(`   🎯 Trigger column ${inst.columnname} (child, via triggeredby2=${inst.triggeredby2}=${val}) enables MOP: ${actualMopName}`);
                            continue;
                        }
                    }
                }
            }
            // Check parent row (if exists)
            if (parentRow && parentRow[inst.columnname] !== undefined) {
                const tempActual = await getActualMopName(inst, parentRow);
                if (tempActual && availableMOPs.has(tempActual)) continue;
                if (inst.triggeredby2 && parentRow[inst.triggeredby2]) {
                    const val = cleanNumber(parentRow[inst.triggeredby2]);
                    if (val > 0) {
                        const actualMopName = await getActualMopName(inst, parentRow);
                        if (actualMopName) {
                            availableMOPs.add(actualMopName);
                            console.log(`   🎯 Trigger column ${inst.columnname} (parent, via triggeredby2=${inst.triggeredby2}=${val}) enables MOP: ${actualMopName}`);
                        }
                    }
                }
            }
        }

        console.log(`   📋 Available MOPs:`, Array.from(availableMOPs));

        if (!availableMOPs.has(mopcall) && !isCashMOP(mopcall)) {
            return res.json({ 
                success: false, 
                found: false, 
                message: `MOP "${mopcall}" not available for this bundle` 
            });
        }
        // ===== END MOP AVAILABILITY CHECK =====

        // ===== FETCH ALL INSTRUCTIONS AGAIN =====
        const allInstructions = allInstResult.rows;
        let relevantInstructions = [];

        // ✅ FIXED: OR condition - check both child and parent independently
        for (const inst of allInstructions) {
            const childHasValue = childColumnsWithValue.includes(inst.columnname);
            const parentHasValue = parentColumnsWithValue.includes(inst.columnname);

            // If neither has value, skip this instruction entirely
            if (!childHasValue && !parentHasValue) {
                continue;
            }

            // Process child version if child has value
            if (childHasValue) {
                const childInst = { ...inst, source: 'child', sourceRow: childRow, value: cleanNumber(childRow[inst.columnname]) };
                relevantInstructions.push(childInst);
                console.log(`   ✅ Child has value for ${inst.columnname}: ${cleanNumber(childRow[inst.columnname])}`);
            }

            // Process parent version if parent has value
            if (parentHasValue) {
                const parentInst = { ...inst, source: 'parent', sourceRow: parentRow, value: cleanNumber(parentRow[inst.columnname]) };
                relevantInstructions.push(parentInst);
                console.log(`   ✅ Parent has value for ${inst.columnname}: ${cleanNumber(parentRow[inst.columnname])}`);
            }
        }

        // Remove duplicates (same source + column)
        const uniqueMap = new Map();
        relevantInstructions.forEach(inst => {
            const key = `${inst.source}_${inst.columnname}`;
            uniqueMap.set(key, inst);
        });
        const uniqueInstructions = Array.from(uniqueMap.values());

        console.log(`   🎯 After filtering: ${uniqueInstructions.length} instructions remain (${uniqueInstructions.filter(i => i.source === 'parent').length} from parent, ${uniqueInstructions.filter(i => i.source === 'child').length} from child)`);

        // ===== HIWALAY NA COMPUTATION: CHILD AT PARENT =====
        const childSRP = cleanNumber(childRow.c13);
        const parentSRP = parentRow ? cleanNumber(parentRow.c13) : 0;

        let childSubtract = 0;
        let childAdd = 0;
        let parentSubtract = 0;
        let parentAdd = 0;

        const adjustments = [];

        // --- Process child instructions ---
        const childInstructions = uniqueInstructions.filter(inst => inst.source === 'child');
        console.log(`   🔹 Processing ${childInstructions.length} child instructions...`);
        for (const inst of childInstructions) {
            // For trigger columns, decide inclusion based on relevance to requested MOP
            if (inst.mopx === 'mopx') {
                // Determine actual MOP name for this trigger instruction using its source row
                const actualInstMopName = await getActualMopName(inst, inst.sourceRow);
                const conditionAll = inst.conditionx && inst.conditionx.toString().trim().toLowerCase() === 'all';
                const matchesRequested = actualInstMopName === mopcall;

                if (!conditionAll && !matchesRequested) {
                    console.log(`   ⏭️ Skipping trigger column ${inst.columnname} (child) - not relevant for ${mopcall}`);
                    continue;
                }
                if (matchesRequested) {
                    console.log(`   🔧 Trigger column ${inst.columnname} (child) matches requested MOP "${mopcall}"`);
                }
            }

            const value = inst.value;
            if (value === 0) continue;

            // Determine arrange value: if conditionx='All', use targetArrangex, else use original arrangex
            let arrangeValue = parseInt(inst.arrangex) || 0;
            if (inst.conditionx && inst.conditionx.toString().trim().toLowerCase() === 'all') {
                arrangeValue = targetArrangex;
                console.log(`   🔧 conditionx='All' (child) - using target arrangex ${targetArrangex} instead of original ${inst.arrangex}`);
            }
            
            const adjName = inst.descx || inst.columnname;
            const displayName = `${adjName} (Sub)`;
            
            // Only create adjustment if adjName exists in formulaMap
            if (!formulaMap.has(adjName)) {
                console.log(`   ⏭️ Skipping child adjustment for ${inst.columnname} (descx="${adjName}") because not found in piaformula`);
                continue;
            }

            // Get operation from piaformula
            const calcType = formulaMap.get(adjName);

            // Add to adjustments list for response
            adjustments.push({
                adjustmentx: displayName,
                amountx: value,
                formatted: formatCurrency(value),
                calcx: calcType,
                source: 'child',
                originalDesc: adjName,
                arrangex: arrangeValue
            });

            // Accumulate child totals
            if (calcType === 'Add') {
                childAdd += value;
                console.log(`   ✅ Child Add: ${displayName} = ${value}`);
            } else {
                childSubtract += value;
                console.log(`   ✅ Child Subtract: ${displayName} = ${value}`);
            }
        }

        // --- Process parent instructions (if parent exists) ---
        if (parentRow) {
            const parentInstructions = uniqueInstructions.filter(inst => inst.source === 'parent');
            console.log(`   🔹 Processing ${parentInstructions.length} parent instructions...`);
            for (const inst of parentInstructions) {
                // For trigger columns, decide inclusion based on relevance to requested MOP
                if (inst.mopx === 'mopx') {
                    const actualInstMopName = await getActualMopName(inst, inst.sourceRow);
                    const conditionAll = inst.conditionx && inst.conditionx.toString().trim().toLowerCase() === 'all';
                    const matchesRequested = actualInstMopName === mopcall;

                    if (!conditionAll && !matchesRequested) {
                        console.log(`   ⏭️ Skipping trigger column ${inst.columnname} (parent) - not relevant for ${mopcall}`);
                        continue;
                    }
                    if (matchesRequested) {
                        console.log(`   🔧 Trigger column ${inst.columnname} (parent) matches requested MOP "${mopcall}"`);
                    }
                }

                const value = inst.value;
                if (value === 0) continue;

                let arrangeValue = parseInt(inst.arrangex) || 0;
                if (inst.conditionx && inst.conditionx.toString().trim().toLowerCase() === 'all') {
                    arrangeValue = targetArrangex;
                    console.log(`   🔧 conditionx='All' (parent) - using target arrangex ${targetArrangex} instead of original ${inst.arrangex}`);
                }
                
                const adjName = inst.descx || inst.columnname;
                const displayName = `${adjName} (Main)`;
                
                if (!formulaMap.has(adjName)) {
                    console.log(`   ⏭️ Skipping parent adjustment for ${inst.columnname} (descx="${adjName}") because not found in piaformula`);
                    continue;
                }

                const calcType = formulaMap.get(adjName);

                adjustments.push({
                    adjustmentx: displayName,
                    amountx: value,
                    formatted: formatCurrency(value),
                    calcx: calcType,
                    source: 'parent',
                    originalDesc: adjName,
                    arrangex: arrangeValue
                });

                if (calcType === 'Add') {
                    parentAdd += value;
                    console.log(`   ✅ Parent Add: ${displayName} = ${value}`);
                } else {
                    parentSubtract += value;
                    console.log(`   ✅ Parent Subtract: ${displayName} = ${value}`);
                }
            }
        }

        // ===== COMPUTE CHILD AND PARENT PAYONLY =====
        const childNetSave = childSubtract - childAdd;
        const childPayOnly = childSRP - childNetSave;

        const parentNetSave = parentSubtract - parentAdd;
        const parentPayOnly = parentSRP - parentNetSave;

        // Total PayOnly
        const totalPayOnly = childPayOnly + parentPayOnly;
        const totalMonthly = totalPayOnly / months;

        console.log(`\n📊 CHILD: SRP=${childSRP}, Subtract=${childSubtract}, Add=${childAdd}, NetSave=${childNetSave}, PayOnly=${childPayOnly}`);
        if (parentRow) {
            console.log(`   PARENT: SRP=${parentSRP}, Subtract=${parentSubtract}, Add=${parentAdd}, NetSave=${parentNetSave}, PayOnly=${parentPayOnly}`);
        }
        console.log(`   TOTAL: PayOnly=${totalPayOnly}, Monthly=${totalMonthly}`);

        // Prepare response (use targetArrangex for totals map)
        const totalsByArrangex = {
            [targetArrangex]: {
                subtract: childSubtract + parentSubtract,
                add: childAdd + parentAdd
            }
        };
        const netSaveByArrangex = {
            [targetArrangex]: (childSubtract + parentSubtract) - (childAdd + parentAdd)
        };
        const payOnlyByArrangex = {
            [targetArrangex]: totalPayOnly
        };
        const monthlyByArrangex = {
            [targetArrangex]: totalMonthly
        };

        // Build response
        return res.json({
            success: true,
            found: true,
            data: {
                product: {
                    sku: childRow.c9,
                    description: childRow.c10 || '',
                    brand: childRow.c11 || '',
                    freedisplay: childRow.freedisplay || '',
                    c215: childRow.c215,
                    c220: childRow.c220,
                    c238: childRow.c238,
                    sheetname: childRow.sheetname || '',
                    parentSku: parentRow?.c9 || '',
                    parentDescription: parentRow?.c10 || ''
                },
                adjustments,
                calculations: {
                    srp: childSRP, // Keep child SRP for reference, but total is in payOnlyByArrangex
                    months,
                    hasMonthly,
                    totalsByArrangex,
                    netSaveByArrangex,
                    payOnlyByArrangex,
                    monthlyByArrangex,
                    // Provide detailed breakdown
                    breakdown: {
                        child: {
                            srp: childSRP,
                            subtract: childSubtract,
                            add: childAdd,
                            netSave: childNetSave,
                            payOnly: childPayOnly
                        },
                        parent: parentRow ? {
                            srp: parentSRP,
                            subtract: parentSubtract,
                            add: parentAdd,
                            netSave: parentNetSave,
                            payOnly: parentPayOnly
                        } : null
                    }
                }
            }
        });

    } catch (error) {
        console.error("❌ ERROR in get-bundle-computation:", error);
        return res.status(500).json({ 
            success: false, 
            message: "Server error: " + error.message 
        });
    }
});

// ========== GET C215 COMPUTATION ==========
router.post("/get-c215-computation", async (req, res) => {
    try {
        const { sku, promotype, mopcall, c238, c215 } = req.body;
        
        if (!sku || typeof sku !== 'string' || !sku.trim()) {
            return res.json({ success: false, message: "SKU is required" });
        }
        
        if (!promotype || typeof promotype !== 'string' || !promotype.trim()) {
            return res.json({ success: false, message: "Promo type is required" });
        }
        
        if (!c238 || typeof c238 !== 'string' || !c238.trim()) {
            return res.json({ success: false, message: "C238 is required" });
        }
        
        if (!c215 || typeof c215 !== 'string' || !c215.trim()) {
            return res.json({ success: false, message: "C215 is required" });
        }
        
        if (mopcall && typeof mopcall !== 'string') {
            return res.json({ success: false, message: "Invalid MOP format" });
        }

        console.log(`\n🔍 GET C215 COMPUTATION - SKU: ${sku}, Promo: ${promotype}, MOP: ${mopcall || 'Cash / Straight'}`);

        // Load formula map
        const formulaMap = await getFormulaMap();

        const mopToUse = mopcall || 'Cash / Straight';
        
        const months = extractMonthsFromMOP(mopToUse);
        const hasMonthly = months > 1;
        
        let targetArrangex = 1;
        if (isCashMOP(mopToUse)) {
            targetArrangex = extractArrangexFromCashMOP(mopToUse);
            console.log(`   💰 Cash variant detected: arrangex = ${targetArrangex}`);
        }
        console.log(`   📅 Months: ${months}, hasMonthly: ${hasMonthly}`);

        // Try to get as bundle first, but if not bundle, get regular row
        let row = null;
        let parentRow = null;
        
        try {
            const bundleResult = await getBundleRows(sku, promotype, c215);
            row = bundleResult.row;
            parentRow = bundleResult.parentRow;
            console.log("   ✅ Found as bundle item");
        } catch (e) {
            // Not a bundle, try regular query
            const regularQuery = `
                SELECT * FROM piamaintbl 
                WHERE c9 = $1 AND promotype = $2 AND c238 = $3
                AND startdate <= CURRENT_DATE AND enddate >= CURRENT_DATE
                AND (writemade IS NULL OR writemade = '' OR writemade != 'deleted')
                ORDER BY promox DESC LIMIT 1
            `;
            const result = await pool.query(regularQuery, [sku.trim(), promotype.trim(), c238]);
            row = result.rows[0] || null;
            console.log("   ✅ Found as regular item");
        }

        if (!row) {
            return res.json({ success: false, message: "No active promotion found for this SKU" });
        }

        const piamaintblSheetname = row?.sheetname || parentRow?.sheetname || '';
        console.log(`   📋 Sheetname: ${piamaintblSheetname}`);

        // ===== CHECK AVAILABLE MOPS =====
        const columnsWithValue = [];
        for (const [colName, value] of Object.entries(row)) {
            if (!colName.startsWith('c')) continue;
            if (cleanNumber(value) > 0) {
                columnsWithValue.push(colName);
            }
        }

        // ----- UPDATED: Fetch all trigger columns from piaparticipated (excluding deleted) -----
        const allTriggerColumnsQuery = `
            SELECT 
                p.columnname,
                p.triggeredby2,
                p.mopx,
                a.mopx AS display_mopx,
                a.mopx AS mop_name
            FROM piaparticipated p
            LEFT JOIN piaavailability a 
                ON a.columnname = p.triggeredby 
                AND a.purposex = 'month indicator' 
                AND a.writemade != 'deleted'   -- ✅ DAGDAG: exclude deleted availability
            WHERE p.mopx = 'mopx'
              AND p.writemade != 'deleted'      -- ✅ DAGDAG: exclude deleted participated
        `;
        const allTriggerResult = await pool.query(allTriggerColumnsQuery);
        // -----

        // Build availableMOPs set
        const availableMOPs = new Set();
        availableMOPs.add('Cash / Straight');
        for (let i = 1; i <= 5; i++) {
            availableMOPs.add(`Cash / Straight ${i}`);
        }
        console.log(`   💰 Cash / Straight and all variants are always available`);

        // 1. Add MOPs from columns that have positive values
        // ✅ UPDATED: piaparticipated query with writemade filter
        const allInstQuery = `
            SELECT 
                p.columnname,
                p.descx,
                p.triggeredby,
                p.triggeredby2,
                p.mopx,
                p.arrangex,
                p.sheetname,
                p.conditionx,
                a.mopx AS display_mopx,
                a.mopx AS mop_name
            FROM piaparticipated p
            LEFT JOIN piaavailability a 
                ON a.columnname = p.triggeredby 
                AND a.purposex = 'month indicator' 
                AND a.writemade != 'deleted'   -- ✅ DAGDAG: exclude deleted availability
            WHERE p.columnname = ANY($1::text[])
              AND p.writemade != 'deleted'      -- ✅ DAGDAG: exclude deleted participated
        `;
        const allInstResult = await pool.query(allInstQuery, [columnsWithValue]);

        for (const inst of allInstResult.rows) {
            if (inst.mopx === 'mopx') {
                const actualMopName = await getActualMopName(inst, row);
                if (actualMopName) {
                    availableMOPs.add(actualMopName);
                    console.log(`   🎯 Trigger column ${inst.columnname} (value > 0) enables MOP: ${actualMopName}`);
                }
            }
        }

        // 2. Add MOPs from trigger columns that have zero value but triggeredby2 > 0
        for (const inst of allTriggerResult.rows) {
            const tempActual = await getActualMopName(inst, row);
            if (tempActual && availableMOPs.has(tempActual)) continue;

            if (inst.triggeredby2 && row[inst.triggeredby2]) {
                const val = cleanNumber(row[inst.triggeredby2]);
                if (val > 0) {
                    const actualMopName = await getActualMopName(inst, row);
                    if (actualMopName) {
                        availableMOPs.add(actualMopName);
                        console.log(`   🎯 Trigger column ${inst.columnname} (via triggeredby2=${inst.triggeredby2}=${val}) enables MOP: ${actualMopName}`);
                    }
                }
            }
        }

        console.log(`   📋 Available MOPs:`, Array.from(availableMOPs));

        if (!availableMOPs.has(mopToUse) && !isCashMOP(mopToUse)) {
            return res.json({ 
                success: false, 
                found: false, 
                message: `MOP "${mopToUse}" not available for this product` 
            });
        }
        // ===== END MOP AVAILABILITY CHECK =====

        // Use the main row (if bundle, row is childRow)
        const targetRow = row;

        const allInstructions = allInstResult.rows;
        let relevantInstructions = [];

        for (const inst of allInstructions) {
            const colName = inst.columnname;
            const numericValue = cleanNumber(targetRow[colName]);
            const arrangeValue = parseInt(inst.arrangex) || 0;
            const piaparticipatedSheetname = inst.sheetname || '';

            let instructionMopName = null;
            if (inst.mopx === 'mopx') {
                instructionMopName = await getActualMopName(inst, targetRow);
            } else {
                instructionMopName = inst.display_mopx || inst.mopx || inst.mop_name;
            }

            let include = false;

            if (inst.conditionx && inst.conditionx.toString().trim().toLowerCase() === 'all') {
                include = true;
                console.log(`   ✅ Including ${colName} because conditionx = 'All'`);
            }
            else if (isCashMOP(mopToUse)) {
                if (isCashMOP(instructionMopName)) {
                    if (targetArrangex === 1) {
                        include = (numericValue > 0) 
                                || (numericValue === 0 && arrangeValue === 1)
                                || (numericValue === 0 && arrangeValue > 1 
                                    && piamaintblSheetname === piaparticipatedSheetname);
                    } else {
                        include = (arrangeValue === targetArrangex) && 
                                 ((numericValue > 0) 
                                  || (numericValue === 0 && arrangeValue === 1)
                                  || (numericValue === 0 && arrangeValue > 1 
                                      && piamaintblSheetname === piaparticipatedSheetname));
                    }
                    if (include) {
                        console.log(`   ✅ Including Cash ${colName} for ${mopToUse}`);
                    }
                }
            }
            else {
                if (instructionMopName === mopToUse) {
                    include = numericValue > 0;
                    if (include) {
                        console.log(`   ✅ Including ${colName} for MOP ${mopToUse}`);
                    }
                }
            }

            if (!include) continue;

            if (inst.triggeredby && inst.triggeredby !== colName) {
                if (piaparticipatedSheetname) {
                    console.log(`   ✅ Sheetname found - bypassing trigger for ${colName}`);
                } else {
                    const triggerVal = cleanNumber(targetRow[inst.triggeredby]);
                    if (triggerVal <= 0) {
                        console.log(`   ⏭️ Skipping ${colName} - trigger zero, no sheetname`);
                        continue;
                    }
                }
            }

            relevantInstructions.push(inst);
        }

        const uniqueMap = new Map();
        relevantInstructions.forEach(inst => uniqueMap.set(inst.columnname, inst));
        const uniqueInstructions = Array.from(uniqueMap.values());

        console.log(`   🎯 After filtering: ${uniqueInstructions.length} instructions remain`);

        const adjustmentsByArrangex = new Map();
        
        for (const inst of uniqueInstructions) {
            // For trigger columns, decide inclusion based on relevance to requested MOP
            if (inst.mopx === 'mopx') {
                const actualInstMopName = await getActualMopName(inst, targetRow);
                const conditionAll = inst.conditionx && inst.conditionx.toString().trim().toLowerCase() === 'all';
                const matchesRequested = actualInstMopName === mopToUse;

                if (!conditionAll && !matchesRequested) {
                    console.log(`   ⏭️ Skipping trigger column ${inst.columnname} from adjustments (mopx is "mopx", not relevant for ${mopToUse})`);
                    continue;
                }
                if (matchesRequested) {
                    console.log(`   🔧 Trigger column ${inst.columnname} matches requested MOP "${mopToUse}"`);
                }
            }

            const value = cleanNumber(targetRow[inst.columnname]);
            if (value === 0) continue;

            let arrangeValue = parseInt(inst.arrangex) || 0;
            if (inst.conditionx && inst.conditionx.toString().trim().toLowerCase() === 'all') {
                arrangeValue = targetArrangex;
                console.log(`   🔧 conditionx='All' - using target arrangex ${targetArrangex} instead of original ${inst.arrangex}`);
            }
            
            const adjName = inst.descx || inst.columnname;
            
            // **NEW CHECK**: Only create adjustment if adjName exists in formulaMap
            if (!formulaMap.has(adjName)) {
                console.log(`   ⏭️ Skipping adjustment for ${inst.columnname} because descx "${adjName}" not found in piaformula`);
                continue;
            }

            // Get operation from piaformula
            const calcType = formulaMap.get(adjName);

            if (!adjustmentsByArrangex.has(arrangeValue)) {
                adjustmentsByArrangex.set(arrangeValue, new Map());
            }
            
            const descMap = adjustmentsByArrangex.get(arrangeValue);

            if (descMap.has(adjName)) {
                const existing = descMap.get(adjName);
                existing.amountx += value;
                existing.formatted = formatCurrency(existing.amountx);
                console.log(`   🔄 Arrangex ${arrangeValue}: ${calcType} ${adjName} += ${value} → total ${existing.amountx}`);
            } else {
                descMap.set(adjName, {
                    adjustmentx: adjName,
                    amountx: value,
                    formatted: formatCurrency(value),
                    calcx: calcType
                });
                console.log(`   ✅ Arrangex ${arrangeValue}: ${calcType} ${adjName} = ${value} (new)`);
            }
        }

        const srp = cleanNumber(targetRow.c13);
        
        const adjustments = [];
        const totalsByArrangex = new Map();
        const netSaveByArrangex = new Map();
        const payOnlyByArrangex = new Map();
        const monthlyByArrangex = new Map();

        if (adjustmentsByArrangex.size === 0) {
            console.log(`   ℹ️ No adjustments found for arrangex ${targetArrangex}, using default values (PayOnly = SRP)`);
            totalsByArrangex.set(targetArrangex, { subtract: 0, add: 0 });
            netSaveByArrangex.set(targetArrangex, 0);
            payOnlyByArrangex.set(targetArrangex, srp);
            monthlyByArrangex.set(targetArrangex, srp / months);
        } else {
            for (const [arrangeValue, descMap] of adjustmentsByArrangex) {
                let subtract = 0;
                let add = 0;
                
                for (const adjustment of descMap.values()) {
                    adjustments.push({ ...adjustment, arrangex: arrangeValue });
                    if (adjustment.calcx === 'Add') add += adjustment.amountx;
                    else subtract += adjustment.amountx;
                }
                
                totalsByArrangex.set(arrangeValue, { subtract, add });
                const netSave = subtract - add;
                netSaveByArrangex.set(arrangeValue, netSave);
                const payOnly = srp - netSave;
                payOnlyByArrangex.set(arrangeValue, payOnly);
                const monthly = payOnly / months;
                monthlyByArrangex.set(arrangeValue, monthly);
            }
        }

        console.log(`\n📊 C215 RESULTS for "${mopToUse}" (arrangex ${targetArrangex}):`);
        for (const [arr, { subtract, add }] of totalsByArrangex) {
            const netSave = netSaveByArrangex.get(arr);
            const payOnly = payOnlyByArrangex.get(arr);
            const monthly = monthlyByArrangex.get(arr);
            console.log(`   Arrangex ${arr}: Subtract=₱${subtract}, Add=₱${add}, NetSave=₱${netSave}, PayOnly=₱${payOnly}, Monthly=₱${monthly}`);
        }

        return res.json({
            success: true,
            found: true,
            data: {
                product: {
                    sku: targetRow.c9,
                    description: targetRow.c10 || '',
                    brand: targetRow.c11 || '',
                    freedisplay: targetRow.freedisplay || '',
                    sheetname: targetRow.sheetname || ''
                },
                adjustments,
                calculations: {
                    srp,
                    months,
                    hasMonthly,
                    totalsByArrangex: Object.fromEntries(totalsByArrangex),
                    netSaveByArrangex: Object.fromEntries(netSaveByArrangex),
                    payOnlyByArrangex: Object.fromEntries(payOnlyByArrangex),
                    monthlyByArrangex: Object.fromEntries(monthlyByArrangex)
                }
            }
        });

    } catch (error) {
        console.error("❌ ERROR in get-c215-computation:", error);
        return res.status(500).json({ 
            success: false, 
            message: "Server error: " + error.message 
        });
    }
});

export default router;