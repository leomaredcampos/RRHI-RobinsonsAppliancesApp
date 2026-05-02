// ========== backend/routes/piamobile/piamobile.mops.bundle.js ==========
// BUNDLE-SPECIFIC MOP HANDLING FOR PIA MOBILE
// Contains: Bundle row retrieval, parent row logic, and GET BUNDLE COMPUTATION endpoint
// UPDATED: Added childRelevant flag for frontend card visibility
// FIXED: Removed incorrect imports, added missing helper functions
// ADDED: Filtering by c238 and promox in getBundleRows

import express from "express";
import { 
    pool, 
    cleanNumber, 
    formatCurrency
} from "./piamobile.helpers.js";

const router = express.Router(); // for routes

// ==================== MISSING HELPER FUNCTIONS (from main) ====================

/**
 * Extract months from MOP string (e.g., "6 mos. 0% Card Installment" -> 6)
 */
function extractMonthsFromMOP(mopString) {
    if (!mopString) return 1;
    const match = mopString.match(/(\d+)\s+mos/);
    return match ? parseInt(match[1]) : 1;
}

/**
 * Check if MOP is a Cash type (including variants like "Cash / Straight 2")
 */
function isCashMOP(mopString) {
    if (!mopString) return false;
    return mopString.toLowerCase().startsWith('cash / straight');
}

/**
 * Extract arrangex from Cash MOP (e.g., "Cash / Straight 2" -> 2)
 */
function extractArrangexFromCashMOP(mopString) {
    if (!mopString) return 1;
    const match = mopString.match(/Cash\s*\/\s*Straight(?:\s+(\d+))?/i);
    return match && match[1] ? parseInt(match[1]) : 1;
}

/**
 * Load formula map from piaformula table
 */
async function getFormulaMap() {
    const formulaMap = new Map();
    try {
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

/**
 * Get actual MOP name using triggeredby2 logic (copied from main)
 */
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

// ==================== EXISTING HELPER FUNCTIONS (from your code) ====================

/**
 * Get Bundle row and its parent row
 * @param {string} sku - SKU of the bundle item (c220)
 * @param {string} promotype - Promo type (should be 'Bundle')
 * @param {string} c215 - C215 value for the bundle child
 * @param {string} c238 - C238 value (bundle group) – optional, default null
 * @param {number} promox - Promo priority – optional, default null
 * @returns {Object} - { row, parentRow }
 */
export const getBundleRows = async (sku, promotype, c215, c238 = null, promox = null) => {
    console.log(`📦 Getting row for Bundle item with c215: ${c215}, c238: ${c238}, promox: ${promox}`);
    
    // Build WHERE clause dynamically
    let conditions = `c220 = $1 AND c215 = $2 AND promotype = $3 
                      AND startdate <= CURRENT_DATE AND enddate >= CURRENT_DATE 
                      AND statusx != 'deactivated' AND writemade != 'deleted'`;
    const params = [sku.trim(), c215, promotype.trim()];
    let paramIndex = 4;
    
    if (c238 !== null && c238 !== '') {
        conditions += ` AND c238 = $${paramIndex}`;
        params.push(c238);
        paramIndex++;
    }
    
    if (promox !== null && promox !== '') {
        conditions += ` AND promox = $${paramIndex}`;
        params.push(promox);
    }
    
    const bundleQuery = `
        SELECT * 
        FROM piamaintbl 
        WHERE ${conditions}
        ORDER BY promox DESC
        LIMIT 1
    `;
    
    const bundleResult = await pool.query(bundleQuery, params);
    const row = bundleResult.rows[0] || null;
    
    let parentRow = null;
    
    if (row && row.c220) {
        // Get parent row for Bundle items – we may also filter by c238 and promox if needed
        let parentConditions = `c9 = $1 AND promotype = $2 
                                AND startdate <= CURRENT_DATE AND enddate >= CURRENT_DATE 
                                AND statusx != 'deactivated' AND writemade != 'deleted'`;
        const parentParams = [row.c220, promotype.trim()];
        let parentParamIndex = 3;
        
        if (c238 !== null && c238 !== '') {
            parentConditions += ` AND c238 = $${parentParamIndex}`;
            parentParams.push(c238);
            parentParamIndex++;
        }
        
        if (promox !== null && promox !== '') {
            parentConditions += ` AND promox = $${parentParamIndex}`;
            parentParams.push(promox);
        }
        
        const parentQuery = `
            SELECT * 
            FROM piamaintbl 
            WHERE ${parentConditions}
            ORDER BY promox DESC
            LIMIT 1
        `;
        const parentResult = await pool.query(parentQuery, parentParams);
        parentRow = parentResult.rows[0] || null;
        
        if (parentRow) {
            console.log(`   👪 Found parent row for Bundle item: ${row.c220}`);
        }
    }
    
    return { row, parentRow };
};

/**
 * Check if Bundle item has cash values
 * MODIFIED: Checks parent first, falls back to child if parent has no cash values
 * @param {Object} parentRow - Parent row
 * @param {Object} childRow - Child row (bundle item)
 * @returns {Object} - { hasCashStraightValue, hasCashOption2Value, hasAnyCashValue }
 */
export const checkBundleCashValues = (parentRow, childRow) => {
    // Determine which row to use for cash checking
    let primaryRow = parentRow;
    
    // If parent exists but has no cash values, check if child has cash values
    if (parentRow) {
        const parentHasCash = 
            cleanNumber(parentRow.c15) > 0 || 
            cleanNumber(parentRow.c16) > 0 || 
            cleanNumber(parentRow.c256) > 0 || 
            cleanNumber(parentRow.c257) > 0 ||
            cleanNumber(parentRow.c202) > 0 || 
            cleanNumber(parentRow.c203) > 0;
        
        // If parent has no cash but child exists, use child for cash checking
        if (!parentHasCash && childRow) {
            console.log(`      Parent has no cash values, falling back to child for cash checking`);
            primaryRow = childRow;
        }
    } else if (childRow) {
        // No parent, use child directly
        primaryRow = childRow;
    }
    
    if (!primaryRow) {
        return { 
            hasCashStraightValue: false, 
            hasCashOption2Value: false, 
            hasAnyCashValue: false 
        };
    }
    
    const hasCashStraightValue = 
        cleanNumber(primaryRow.c15) > 0 || 
        cleanNumber(primaryRow.c16) > 0 || 
        cleanNumber(primaryRow.c256) > 0 || 
        cleanNumber(primaryRow.c257) > 0 ||
        cleanNumber(primaryRow.c202) > 0 || 
        cleanNumber(primaryRow.c203) > 0;
    
    const hasCashOption2Value = 
        cleanNumber(primaryRow.c256) > 0 || 
        cleanNumber(primaryRow.c257) > 0 || 
        cleanNumber(primaryRow.c202) > 0 || 
        cleanNumber(primaryRow.c203) > 0;
    
    const hasAnyCashValue = hasCashStraightValue || hasCashOption2Value;
    
    console.log(`      Cash values - Straight: ${hasCashStraightValue}, Option2: ${hasCashOption2Value} (using ${primaryRow === parentRow ? 'parent' : 'child'})`);
    
    return { hasCashStraightValue, hasCashOption2Value, hasAnyCashValue };
};

/**
 * Get stopper value for Bundle (checks parent row first)
 * RETAINED: Parent priority, child fallback
 * @param {string} stoperx - Stopper column name
 * @param {Object} row - Current row
 * @param {Object} parentRow - Parent row
 * @returns {number} - Cleaned stopper value
 */
export const getBundleStopperValue = (stoperx, row, parentRow) => {
    // Priority 1: Parent row
    if (parentRow && parentRow[stoperx] && cleanNumber(parentRow[stoperx]) > 0) {
        return cleanNumber(parentRow[stoperx]);
    }
    // Priority 2: Child row (fallback)
    if (row && row[stoperx]) {
        return cleanNumber(row[stoperx]);
    }
    return 0;
};

/**
 * Get bundle row and determine which row should be primary for display
 * @param {string} sku - SKU
 * @param {string} promotype - Promo type
 * @param {string} c215 - C215 value
 * @param {string} c238 - C238 value (bundle group)
 * @param {number} promox - Promo priority
 * @returns {Object} - { row, parentRow, primaryRow, hasParentCash }
 */
export const getBundleDisplayInfo = async (sku, promotype, c215, c238 = null, promox = null) => {
    const { row, parentRow } = await getBundleRows(sku, promotype, c215, c238, promox);
    
    if (!row) {
        return { row: null, parentRow: null, primaryRow: null, hasParentCash: false };
    }
    
    // Determine which row has cash values (for MOP filtering)
    let primaryRow = parentRow;
    let hasParentCash = false;
    
    if (parentRow) {
        hasParentCash = 
            cleanNumber(parentRow.c15) > 0 || 
            cleanNumber(parentRow.c16) > 0 || 
            cleanNumber(parentRow.c256) > 0 || 
            cleanNumber(parentRow.c257) > 0 ||
            cleanNumber(parentRow.c202) > 0 || 
            cleanNumber(parentRow.c203) > 0;
        
        // If parent has no cash but child does, use child as primary for MOP filtering
        if (!hasParentCash) {
            const childHasCash = 
                cleanNumber(row.c15) > 0 || 
                cleanNumber(row.c16) > 0 || 
                cleanNumber(row.c256) > 0 || 
                cleanNumber(row.c257) > 0 ||
                cleanNumber(row.c202) > 0 || 
                cleanNumber(row.c203) > 0;
            
            if (childHasCash) {
                primaryRow = row;
                console.log(`      Using child row for MOP filtering (parent has no cash)`);
            }
        }
    } else {
        // No parent, use child directly
        primaryRow = row;
    }
    
    return { row, parentRow, primaryRow, hasParentCash };
};

// ==================== GET BUNDLE COMPUTATION ROUTE ====================

/**
 * POST /get-bundle-computation
 * Computes bundle item pricing with childRelevant flag
 * UPDATED: Now passes c238 and promox to getBundleRows
 */
router.post("/get-bundle-computation", async (req, res) => {
    try {
        const { sku, promotype, mopcall, c238, c215, promox } = req.body;
        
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
        
        if (promox !== undefined && promox !== null && typeof promox !== 'number' && typeof promox !== 'string') {
            return res.json({ success: false, message: "Invalid promox format" });
        }

        console.log(`\n🔍 GET BUNDLE COMPUTATION - Parent SKU: ${sku}, Promo: ${promotype}, MOP: ${mopcall}, C238: ${c238}, C215: ${c215}, Promox: ${promox}`);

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

        // Get both parent and child rows – pass c238 and promox
        const { row: childRow, parentRow } = await getBundleRows(sku, promotype, c215, c238, promox);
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

        // ----- Fetch all trigger columns from piaparticipated (excluding deleted) -----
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
                AND a.writemade != 'deleted'
            WHERE p.mopx = 'mopx'
              AND p.writemade != 'deleted'
        `;
        const allTriggerResult = await pool.query(allTriggerColumnsQuery);

        // Build availableMOPs set
        const availableMOPs = new Set();
        availableMOPs.add('Cash / Straight');
        for (let i = 1; i <= 5; i++) {
            availableMOPs.add(`Cash / Straight ${i}`);
        }
        console.log(`   💰 Cash / Straight and all variants are always available`);

        // 1. Add MOPs from columns that have positive values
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
                AND a.writemade != 'deleted'
            WHERE p.columnname = ANY($1::text[])
              AND p.writemade != 'deleted'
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
                // Check parent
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
            // Check parent row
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
        let relevantInstructions = [];

        // OR condition - check both child and parent independently
        for (const inst of allInstResult.rows) {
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

        // ===== DETERMINE IF CHILD IS RELEVANT FOR THIS MOP =====
        let childRelevant = false;
        for (const inst of uniqueInstructions) {
            if (inst.source === 'child') {
                // Determine actual MOP name for this trigger instruction using its source row
                let instructionMopName = null;
                if (inst.mopx === 'mopx') {
                    instructionMopName = await getActualMopName(inst, inst.sourceRow);
                } else {
                    instructionMopName = inst.display_mopx || inst.mopx || inst.mop_name;
                }
                
                const conditionAll = inst.conditionx && inst.conditionx.toString().trim().toLowerCase() === 'all';
                const matchesRequested = instructionMopName === mopcall;
                
                // If conditionAll OR matchesRequested, then child is relevant
                if (conditionAll || matchesRequested) {
                    childRelevant = true;
                    console.log(`   👶 Child is relevant for this MOP (${inst.columnname})`);
                    break;
                }
            }
        }
        console.log(`   👶 Child relevant for this MOP: ${childRelevant}`);

        // ===== GROUP ADJUSTMENTS BY ARRANGEX =====
        const adjustmentsByArrangex = new Map();
        
        for (const inst of uniqueInstructions) {
            // For trigger columns, decide inclusion based on relevance to requested MOP
            if (inst.mopx === 'mopx') {
                // Determine actual MOP name for this trigger instruction using its source row
                const actualInstMopName = await getActualMopName(inst, inst.sourceRow);
                const conditionAll = inst.conditionx && inst.conditionx.toString().trim().toLowerCase() === 'all';
                const matchesRequested = actualInstMopName === mopcall;

                if (!conditionAll && !matchesRequested) {
                    console.log(`   ⏭️ Skipping trigger column ${inst.columnname} from ${inst.source} adjustments (mopx is "mopx", not relevant for ${mopcall})`);
                    continue;
                }
                if (matchesRequested) {
                    console.log(`   🔧 Trigger column ${inst.columnname} (${inst.source}) matches requested MOP "${mopcall}"`);
                }
            }

            const value = inst.value;
            if (value === 0) continue;

            let arrangeValue = parseInt(inst.arrangex) || 0;
            if (inst.conditionx && inst.conditionx.toString().trim().toLowerCase() === 'all') {
                arrangeValue = targetArrangex;
                console.log(`   🔧 conditionx='All' (${inst.source}) - using target arrangex ${targetArrangex} instead of original ${inst.arrangex}`);
            }
            
            const adjName = inst.descx || inst.columnname;
            const source = inst.source === 'parent' ? 'Main' : 'Sub';
            const displayName = `${adjName} (${source})`;
            
            // **NEW CHECK**: Only create adjustment if adjName exists in formulaMap
            if (!formulaMap.has(adjName)) {
                console.log(`   ⏭️ Skipping adjustment for ${inst.columnname} (${source}) because descx "${adjName}" not found in piaformula`);
                continue;
            }

            // Get operation from piaformula
            const calcType = formulaMap.get(adjName);

            if (!adjustmentsByArrangex.has(arrangeValue)) {
                adjustmentsByArrangex.set(arrangeValue, new Map());
            }
            
            const descMap = adjustmentsByArrangex.get(arrangeValue);

            if (descMap.has(displayName)) {
                const existing = descMap.get(displayName);
                existing.amountx += value;
                existing.formatted = formatCurrency(existing.amountx);
                console.log(`   🔄 Arrangex ${arrangeValue} (${source}): ${calcType} ${adjName} += ${value} → total ${existing.amountx}`);
            } else {
                descMap.set(displayName, {
                    adjustmentx: displayName,
                    amountx: value,
                    formatted: formatCurrency(value),
                    calcx: calcType,
                    source: inst.source,
                    sourceSku: inst.sourceRow.c9,
                    originalDesc: adjName
                });
                console.log(`   ✅ Arrangex ${arrangeValue} (${source}): ${calcType} ${adjName} = ${value} (new)`);
            }
        }

        // ===== BUILD RESPONSE WITH DEFAULT VALUES =====
        const srp = cleanNumber(childRow.c13);
        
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

        console.log(`\n📊 BUNDLE RESULTS for "${mopcall}" (arrangex ${targetArrangex}):`);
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
                    srp,
                    months,
                    hasMonthly,
                    totalsByArrangex: Object.fromEntries(totalsByArrangex),
                    netSaveByArrangex: Object.fromEntries(netSaveByArrangex),
                    payOnlyByArrangex: Object.fromEntries(payOnlyByArrangex),
                    monthlyByArrangex: Object.fromEntries(monthlyByArrangex)
                },
                childRelevant // <-- ITO ANG BAGONG FLAG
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

export default router;