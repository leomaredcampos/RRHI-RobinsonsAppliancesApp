// ========== backend/routes/piamobile/piamobile.mops.main.js ==========
// MAIN MOP ROUTER - CONTAINS THE ACTUAL /get-available-mops ENDPOINT
// UPDATED: 
//   - Cash MOPs: (value>0) OR (value=0 AND arrangex=1) OR (value=0 AND arrangex>1 AND piamaintblSheetname = piaparticipated.sheetname)
//   - Sheetname from piamaintbl compared with sheetname from piaparticipated
//   - TRIGGER CHECK BYPASS: If piaparticipated has sheetname, skip trigger validation
//   - ADDED: triggeredby2 support – now uses piainstruct to determine which column to query in piamaintbl
//   - FIXED FOR BUNDLE: Now checks both child and parent rows for MOP availability (OR condition)
//   - FIXED BUNDLE COMPUTATION: Separates child and parent adjustments, provides detailed breakdown
//   - ADDED: Top-level payOnly and monthly in calculations for easier frontend consumption
//   - ADDED: c238 and promox filtering for bundle rows

import express from "express";
import { 
    pool,
    getActivePiamaintblRow,
    cleanNumber,
    formatCurrency
} from "./piamobile.helpers.js";

// ===== IMPORT FUNCTIONS FROM SPLIT FILES =====
import { 
    getColumnsWithValue,
    consolidateMOPs,
    sortMOPs,
    logFinalMOPs,
    checkRowExists
} from "./piamobile.mops.base.js";

import { 
    getBundleRows
} from "./piamobile.mops.bundle.js";

const router = express.Router();

// ========== HELPER FUNCTIONS (from original main file) ==========

// Helper to extract months from MOP string
function extractMonthsFromMOP(mopString) {
    if (!mopString || mopString === 'mopx') return 0;
    const match = mopString.match(/\d+/);
    return match ? parseInt(match[0]) : 0;
}

// Helper to check if MOP name is valid
function isValidMOPName(mopName) {
    return mopName && 
           mopName !== 'mopx' && 
           mopName !== 'undefined' && 
           mopName !== 'null' &&
           mopName.trim() !== '';
}

// Helper to extract months from MOP string (for computation)
function extractMonthsFromMOPCall(mopcall) {
    if (!mopcall) return 1;
    const match = mopcall.match(/(\d+)\s+mos/);
    return match ? parseInt(match[1]) : 1;
}

// Helper to determine if MOP is a Cash type
function isCashMOP(mopString) {
    if (!mopString) return false;
    return mopString.toLowerCase().startsWith('cash / straight');
}

// Helper to extract arrangex from Cash MOP
function extractArrangexFromCashMOP(mopString) {
    if (!mopString) return 1;
    const match = mopString.match(/Cash\s*\/\s*Straight(?:\s+(\d+))?/i);
    return match && match[1] ? parseInt(match[1]) : 1;
}

// ========== FORMULA MAP LOADER ==========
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

// ========== ACTUAL MOP NAME GETTER (for triggeredby2) ==========
async function getActualMopName(inst, sourceRow) {
    // Only for trigger columns (mopx === 'mopx')
    if (inst.mopx !== 'mopx') return null;

    // If triggeredby2 is present and has a numeric value in sourceRow
    if (inst.triggeredby2 && sourceRow[inst.triggeredby2]) {
        const lookupValue = cleanNumber(sourceRow[inst.triggeredby2]);
        if (lookupValue > 0) {
            try {
                // STEP 1: Kunin ang mopmaster mula sa piainstruct
                const mopmasterQuery = `
                    SELECT mopmaster FROM piainstruct 
                    WHERE columnname = $1 AND writemade != 'deleted'
                `;
                const mopmasterResult = await pool.query(mopmasterQuery, [inst.triggeredby2]);
                
                if (mopmasterResult.rows.length === 0) {
                    console.log(`   ⚠️ No mopmaster found for column ${inst.triggeredby2}`);
                    return null;
                }
                
                const mopmaster = mopmasterResult.rows[0].mopmaster;
                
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
    // Fallback to display_mopx
    return inst.display_mopx || inst.mop_name;
}

// ========== GET ACTUAL MOP NAME USING TRIGGEREDBY2 (for get-available-mops) ==========
async function getActualMopNameFromTriggeredBy2(inst, sourceRow) {
    if (inst.mopx !== 'mopx' || !inst.triggeredby2) return null;

    const lookupValue = cleanNumber(sourceRow[inst.triggeredby2]);
    if (lookupValue > 0) {
        try {
            const mopmasterQuery = `SELECT mopmaster FROM piainstruct WHERE columnname = $1`;
            const mopmasterResult = await pool.query(mopmasterQuery, [inst.triggeredby2]);
            
            if (mopmasterResult.rows.length === 0) {
                console.log(`   ⚠️ No mopmaster found for column ${inst.triggeredby2}`);
                return null;
            }
            
            const mopmaster = mopmasterResult.rows[0].mopmaster;
            
            const query = `SELECT ${mopmaster} FROM piamaintbl WHERE ${inst.triggeredby2} = $1 LIMIT 1`;
            const result = await pool.query(query, [lookupValue]);
            
            if (result.rows.length > 0) {
                return result.rows[0][mopmaster];
            }
        } catch (err) {
            console.error(`   Error in triggeredby2 lookup:`, err.message);
        }
    }
    return null;
}

// ========== GET AVAILABLE MOPS ==========
router.post("/get-available-mops", async (req, res) => {
    try {
        const { sku, promotype, c215, c238, promox } = req.body;
        
        if (!sku || typeof sku !== 'string' || !sku.trim()) {
            return res.json({ success: false, found: false, availableMOPs: [], message: "SKU is required" });
        }
        
        if (!promotype || typeof promotype !== 'string' || !promotype.trim()) {
            return res.json({ success: false, found: false, availableMOPs: [], message: "Promo type is required" });
        }
        
        if (c215 && typeof c215 !== 'string') {
            return res.json({ success: false, found: false, availableMOPs: [], message: "Invalid c215 format" });
        }
        
        if (c238 && typeof c238 !== 'string') {
            return res.json({ success: false, found: false, availableMOPs: [], message: "Invalid c238 format" });
        }
        
        if (promox !== undefined && promox !== null && typeof promox !== 'number' && typeof promox !== 'string') {
            return res.json({ success: false, found: false, availableMOPs: [], message: "Invalid promox format" });
        }
        
        console.log("\n🔍 GET MOPS - SKU:", sku, "Promo:", promotype, "C215:", c215, "C238:", c238, "Promox:", promox);

        // ===== STEP 1: GET ROW AND PARENT ROW =====
        let row = null;
        let parentRow = null;
        let piamaintblSheetname = '';
        
        if (promotype === 'Bundle' && (c215 || c238)) {
            const bundleRows = c215
                ? await getBundleRows(sku, promotype, c215, c238, promox)
                : { row: await getActivePiamaintblRow(sku.trim(), promotype.trim(), null, c238), parentRow: null };
            row = bundleRows.row;
            parentRow = bundleRows.parentRow;
            piamaintblSheetname = row?.sheetname || parentRow?.sheetname || '';
            console.log(`   📦 Bundle item - using child row with c9: ${row?.c9}`);
            if (parentRow) {
                console.log(`   👪 Parent row also available with c9: ${parentRow.c9}`);
            }
            console.log(`   📋 Piamaintbl Sheetname: ${piamaintblSheetname}`);
        } else {
            row = await getActivePiamaintblRow(sku.trim(), promotype.trim());
            piamaintblSheetname = row?.sheetname || '';
            console.log(`   ℹ️ Regular promo type - using direct row only`);
            console.log(`   📋 Piamaintbl Sheetname: ${piamaintblSheetname}`);
        }

        if (!row) {
            return res.json({ 
                success: false, 
                found: false, 
                availableMOPs: [],
                message: "No active promotion found" 
            });
        }

        // ===== STEP 2: GET COLUMNS WITH VALUES FROM BOTH ROWS =====
        const rowsToCheck = [row];
        if (promotype === 'Bundle' && parentRow) {
            rowsToCheck.push(parentRow);
        }

        // For Bundle: get ALL rows in the c238 group for MOP availability check
        let rowsToCheckForMOPs = rowsToCheck;
        if (promotype === 'Bundle' && c238) {
            const groupQuery = `
                SELECT * FROM piamaintbl
                WHERE c220 = $1
                  AND promotype = $2
                  AND c238 = $3
                  AND startdate <= CURRENT_DATE
                  AND enddate >= CURRENT_DATE
                  AND statusx != 'deactivated'
                  AND writemade != 'deleted'
            `;
            const groupResult = await pool.query(groupQuery, [sku.trim(), promotype.trim(), c238]);
            if (groupResult.rows.length > 0) {
                rowsToCheckForMOPs = groupResult.rows;
                console.log(`   📦 Using ${groupResult.rows.length} rows from c238 group for MOP check`);
            }
        }

        const columnsWithValueSet = new Set();
        for (const r of rowsToCheckForMOPs) {
            for (const [colName, value] of Object.entries(r)) {
                if (!colName.startsWith('c')) continue;
                const numVal = cleanNumber(value);
                if (numVal > 0) {
                    columnsWithValueSet.add(colName);
                    console.log(`   ✅ ${colName} = ${value} (from ${r === row ? (r === parentRow ? 'parent' : 'child') : 'parent'})`);
                } else {
                    console.log(`   ⚠️ ${colName} = ${value} (${numVal}) (from ${r === row ? (r === parentRow ? 'parent' : 'child') : 'parent'})`);
                }
            }
        }
        const columnsWithValue = Array.from(columnsWithValueSet);

        // ===== STEP 3: EXECUTE DATABASE QUERIES =====
        
        const cashMOPsQuery = `
            SELECT 
                p.columnname,
                p.descx,
                p.triggeredby,
                p.triggeredby2,
                p.mopx,
                p.arrangex,
                p.sheetname,
                a.mopx AS display_mopx,
                a.notapplied,
                a.stoperx
            FROM piaparticipated p
            LEFT JOIN piaavailability a ON 
                a.columnname = p.triggeredby
                AND a.purposex = 'month indicator'
            WHERE p.mopx LIKE $1
        `;
        const cashMOPsResult = await pool.query(cashMOPsQuery, ['Cash / Straight%']);
        console.log(`   🔍 Found ${cashMOPsResult.rows.length} records for Cash / Straight*`);

        const otherQuery = `
            SELECT 
                p.columnname,
                p.descx,
                p.triggeredby,
                p.triggeredby2,
                p.mopx,
                p.arrangex,
                p.sheetname,
                a.mopx AS display_mopx,
                a.notapplied,
                a.stoperx
            FROM piaparticipated p
            LEFT JOIN piaavailability a ON 
                a.columnname = p.triggeredby
                AND a.purposex = 'month indicator'
            WHERE p.columnname = ANY($1::text[])
              AND p.mopx IS NOT NULL
              AND p.mopx != ''
              AND p.mopx NOT LIKE 'Cash / Straight%'
        `;
        const otherResult = await pool.query(otherQuery, [columnsWithValue]);
        console.log(`   🔍 Found ${otherResult.rows.length} other records in piaparticipated`);

        const specialMOPsQuery = `
            SELECT DISTINCT
                a.mopx,
                a.notapplied,
                p.triggeredby,
                p.columnname,
                p.arrangex,
                p.sheetname,
                a.stoperx
            FROM piaparticipated p
            JOIN piaavailability a ON 
                a.columnname = p.triggeredby
                AND a.purposex = 'month indicator'
            WHERE p.triggeredby IS NOT NULL 
                AND p.triggeredby != ''
                AND a.mopx IS NOT NULL
                AND a.mopx != ''
        `;
        const specialMOPsResult = await pool.query(specialMOPsQuery);
        console.log(`   🔍 Found ${specialMOPsResult.rows.length} special MOPs from piaavailability`);

        const triggeredBy2Query = `
            SELECT 
                p.columnname,
                p.descx,
                p.triggeredby,
                p.triggeredby2,
                p.mopx,
                p.arrangex,
                p.sheetname,
                a.mopx AS display_mopx,
                a.notapplied,
                a.stoperx
            FROM piaparticipated p
            LEFT JOIN piaavailability a ON 
                a.columnname = p.triggeredby
                AND a.purposex = 'month indicator'
            WHERE p.mopx = 'mopx'
              AND p.triggeredby2 IS NOT NULL
              AND p.triggeredby2 != ''
        `;
        const triggeredBy2Result = await pool.query(triggeredBy2Query);
        console.log(`   🔍 Found ${triggeredBy2Result.rows.length} trigger columns with triggeredby2`);

        // ===== STEP 4: PROCESS MOPS USING MAP =====
        const mopMap = new Map();

        const shouldIncludeForRow = (inst, sourceRow, sourceType) => {
            const colName = inst.columnname;
            const numericValue = cleanNumber(sourceRow[colName]);
            const arrangeValue = parseInt(inst.arrangex) || 0;
            const piaparticipatedSheetname = inst.sheetname || '';
            
            if (inst.mopx && inst.mopx.startsWith('Cash / Straight')) {
                const include = (numericValue > 0) 
                                || (numericValue === 0 && arrangeValue === 1)
                                || (numericValue === 0 && arrangeValue > 1 
                                    && piamaintblSheetname === piaparticipatedSheetname);
                if (include) {
                    console.log(`   ✅ Cash ${colName} (${sourceType}) - value=${numericValue}, arrange=${arrangeValue}, sheet=${piaparticipatedSheetname}`);
                } else {
                    console.log(`   ⏭️ Skipping Cash ${colName} (${sourceType}) - value=${numericValue}, arrange=${arrangeValue}, sheet=${piaparticipatedSheetname}`);
                }
                return include;
            } else {
                if (numericValue > 0) {
                    console.log(`   ✅ Non-Cash ${colName} (${sourceType}) - value=${numericValue}`);
                    return true;
                }
                return false;
            }
        };

        // PROCESS CASH MOPS
        for (const inst of cashMOPsResult.rows) {
            let included = false;
            for (const sourceRow of rowsToCheckForMOPs) {
                const sourceType = sourceRow === row ? (sourceRow === parentRow ? 'parent' : 'child') : 'parent';
                if (shouldIncludeForRow(inst, sourceRow, sourceType)) {
                    included = true;
                    break;
                }
            }
            if (!included) continue;

            let triggerPass = true;
            if (inst.triggeredby && inst.triggeredby !== inst.columnname) {
                const piaparticipatedSheetname = inst.sheetname || '';
                if (!piaparticipatedSheetname) {
                    let triggerOk = false;
                    for (const sourceRow of rowsToCheckForMOPs) {
                        const triggerVal = cleanNumber(sourceRow[inst.triggeredby]);
                        if (triggerVal > 0) {
                            triggerOk = true;
                            break;
                        }
                    }
                    if (!triggerOk) {
                        console.log(`   ⏭️ Skipping Cash MOP for ${inst.columnname} - no row has positive trigger ${inst.triggeredby}`);
                        triggerPass = false;
                    }
                }
            }
            if (!triggerPass) continue;

            if (inst.notapplied && inst.notapplied === promotype) {
                console.log(`   ⏭️ Skipping Cash - notapplied matches promotype`);
                continue;
            }

            let mopName = inst.display_mopx || inst.mopx;
            
            if (!isValidMOPName(mopName)) {
                console.log(`   ⏭️ Skipping Cash - invalid MOP name: ${mopName}`);
                continue;
            }

            if (!mopMap.has(mopName)) {
                mopMap.set(mopName, {
                    mopx: mopName,
                    months: extractMonthsFromMOP(mopName)
                });
                console.log(`   ✅ Added Cash MOP: ${mopName}`);
            }
        }

        // PROCESS OTHER MOPS
        for (const inst of otherResult.rows) {
            let included = false;
            for (const sourceRow of rowsToCheckForMOPs) {
                const numericValue = cleanNumber(sourceRow[inst.columnname]);
                if (numericValue > 0) {
                    included = true;
                    console.log(`   ✅ Non-Cash ${inst.columnname} (${sourceRow === row ? (sourceRow === parentRow ? 'parent' : 'child') : 'parent'}) - value=${numericValue}`);
                    break;
                }
            }
            if (!included) continue;

            if (inst.triggeredby && inst.triggeredby !== inst.columnname) {
                const piaparticipatedSheetname = inst.sheetname || '';
                if (!piaparticipatedSheetname) {
                    let triggerOk = false;
                    for (const sourceRow of rowsToCheckForMOPs) {
                        const triggerVal = cleanNumber(sourceRow[inst.triggeredby]);
                        if (triggerVal > 0) {
                            triggerOk = true;
                            break;
                        }
                    }
                    if (!triggerOk) {
                        console.log(`   ⏭️ Skipping non-Cash MOP for ${inst.columnname} - no row has positive trigger ${inst.triggeredby}`);
                        continue;
                    }
                } else {
                    console.log(`   ✅ Sheetname found - bypassing trigger check for ${inst.columnname}`);
                }
            }

            if (inst.notapplied && inst.notapplied === promotype) {
                console.log(`   ⏭️ Skipping - notapplied matches promotype`);
                continue;
            }

            let mopName = inst.display_mopx || inst.mopx;
            
            if (!isValidMOPName(mopName)) {
                console.log(`   ⏭️ Skipping - invalid MOP name: ${mopName}`);
                continue;
            }

            if (!mopMap.has(mopName)) {
                mopMap.set(mopName, {
                    mopx: mopName,
                    months: extractMonthsFromMOP(mopName)
                });
                console.log(`   ✅ Added MOP: ${mopName}`);
            }
        }

        // PROCESS SPECIAL MOPS
        for (const inst of specialMOPsResult.rows) {
            if (!isValidMOPName(inst.mopx)) continue;
            if (mopMap.has(inst.mopx)) continue;
            if (!inst.triggeredby) continue;

            let triggerValTotal = 0;
            for (const sourceRow of rowsToCheckForMOPs) {
                triggerValTotal += cleanNumber(sourceRow[inst.triggeredby]);
            }
            if (triggerValTotal <= 0) {
                console.log(`   ⚠️ Skipping ${inst.mopx} - trigger ${inst.triggeredby}=${triggerValTotal} in all rows`);
                continue;
            }

            if (inst.stoperx) {
                let stopValTotal = 0;
                for (const sourceRow of rowsToCheckForMOPs) {
                    stopValTotal += cleanNumber(sourceRow[inst.stoperx]);
                }
                if (stopValTotal > 0) {
                    console.log(`   🚫 SKIPPED special MOP ${inst.mopx} (stoperx ${inst.stoperx} total = ${stopValTotal})`);
                    continue;
                }
            }

            if (inst.notapplied && inst.notapplied === promotype) {
                console.log(`   ⏭️ Skipping special - notapplied matches promotype`);
                continue;
            }

            mopMap.set(inst.mopx, {
                mopx: inst.mopx,
                months: extractMonthsFromMOP(inst.mopx)
            });
            console.log(`   ✅ Added SPECIAL MOP: ${inst.mopx} (triggeredby: ${inst.triggeredby} total = ${triggerValTotal})`);
        }

        // PROCESS TRIGGEREDBY2
        for (const inst of triggeredBy2Result.rows) {
            let added = false;
            for (const sourceRow of rowsToCheckForMOPs) {
                const actualMopName = await getActualMopNameFromTriggeredBy2(inst, sourceRow);
                if (!actualMopName) continue;
                if (mopMap.has(actualMopName)) {
                    added = true;
                    break;
                }
                if (inst.triggeredby) {
                    const triggerVal = cleanNumber(sourceRow[inst.triggeredby]);
                    if (triggerVal <= 0) {
                        console.log(`   ⏭️ Skipping ${actualMopName} from ${inst.columnname} (${sourceRow === row ? (sourceRow === parentRow ? 'parent' : 'child') : 'parent'}) - trigger ${inst.triggeredby}=${triggerVal}`);
                        continue;
                    }
                }
                if (inst.notapplied && inst.notapplied === promotype) {
                    console.log(`   ⏭️ Skipping ${actualMopName} - notapplied matches promotype`);
                    continue;
                }
                if (inst.stoperx) {
                    const stopVal = cleanNumber(sourceRow[inst.stoperx]);
                    if (stopVal > 0) {
                        console.log(`   🚫 SKIPPED ${actualMopName} (stoperx ${inst.stoperx} = ${stopVal})`);
                        continue;
                    }
                }
                mopMap.set(actualMopName, {
                    mopx: actualMopName,
                    months: extractMonthsFromMOP(actualMopName)
                });
                console.log(`   ✅ Added TRIGGEREDBY2 MOP: ${actualMopName} (from ${inst.columnname}, ${inst.triggeredby2}=${cleanNumber(sourceRow[inst.triggeredby2])}, row: ${sourceRow === row ? (sourceRow === parentRow ? 'parent' : 'child') : 'parent'})`);
                added = true;
                break;
            }
            if (!added) {
                console.log(`   ⏭️ No valid MOP from triggeredby2 for ${inst.columnname}`);
            }
        }

        // ===== STEP 5: CONSOLIDATE, SORT, AND RETURN =====
        const consolidatedMOPs = Array.from(mopMap.values())
            .filter(mop => mop && isValidMOPName(mop.mopx))
            .sort((a, b) => {
                if (a.months !== b.months) {
                    return (a.months || 0) - (b.months || 0);
                }
                return (a.mopx || '').localeCompare(b.mopx || '');
            });

        console.log(`\n📋 FINAL MOPS (${consolidatedMOPs.length}):`, 
            consolidatedMOPs.map(m => m.mopx).join(', '));

        return res.json({ 
            success: true, 
            found: consolidatedMOPs.length > 0, 
            availableMOPs: consolidatedMOPs 
        });
        
    } catch (error) {
        console.error("❌ ERROR in get-available-mops:", error);
        return res.status(500).json({ 
            success: false, 
            message: "Server error: " + error.message, 
            availableMOPs: [] 
        });
    }
});

// ========== GET BUNDLE COMPUTATION (COMPLETE WITH childRelevant & BREAKDOWN) ==========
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

        const months = extractMonthsFromMOPCall(mopcall);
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

        // ----- Fetch all trigger columns from piaparticipated -----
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

        // Process trigger instructions from columns with positive values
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
        const allInstructions = allInstResult.rows;
        let relevantInstructions = [];

        // Process both child and parent independently
        for (const inst of allInstructions) {
            const childHasValue = childColumnsWithValue.includes(inst.columnname);
            const parentHasValue = parentColumnsWithValue.includes(inst.columnname);

            if (!childHasValue && !parentHasValue) {
                continue;
            }

            if (childHasValue) {
                const childInst = { ...inst, source: 'child', sourceRow: childRow, value: cleanNumber(childRow[inst.columnname]) };
                relevantInstructions.push(childInst);
                console.log(`   ✅ Child has value for ${inst.columnname}: ${cleanNumber(childRow[inst.columnname])}`);
            }

            if (parentHasValue) {
                const parentInst = { ...inst, source: 'parent', sourceRow: parentRow, value: cleanNumber(parentRow[inst.columnname]) };
                relevantInstructions.push(parentInst);
                console.log(`   ✅ Parent has value for ${inst.columnname}: ${cleanNumber(parentRow[inst.columnname])}`);
            }
        }

        // Remove duplicates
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
            if (inst.source !== 'child') continue;
            
            // Check if this child instruction is relevant to the requested MOP
            if (inst.mopx === 'mopx') {
                const actualInstMopName = await getActualMopName(inst, inst.sourceRow);
                const conditionAll = inst.conditionx && inst.conditionx.toString().trim().toLowerCase() === 'all';
                const matchesRequested = actualInstMopName === mopcall;
                
                if (conditionAll || matchesRequested) {
                    childRelevant = true;
                    console.log(`   👶 Child is RELEVANT via ${inst.columnname} (${actualInstMopName || 'All'})`);
                    break;
                }
            } else {
                // Non-trigger column
                const instructionMopName = inst.display_mopx || inst.mopx || inst.mop_name;
                if (instructionMopName === mopcall) {
                    childRelevant = true;
                    console.log(`   👶 Child is RELEVANT via ${inst.columnname} (${instructionMopName})`);
                    break;
                }
            }
        }
        console.log(`   👶 Child relevant for this MOP: ${childRelevant}`);

        // ===== GROUP ADJUSTMENTS BY ARRANGEX AND SEPARATE CHILD/PARENT TOTALS =====
        const adjustmentsByArrangex = new Map();
        
        // Separate accumulators for child and parent
        let childSubtract = 0, childAdd = 0;
        let parentSubtract = 0, parentAdd = 0;
        
        for (const inst of uniqueInstructions) {
            // For trigger columns, decide inclusion based on relevance to requested MOP
            if (inst.mopx === 'mopx') {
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
            } else {
                // For non-trigger, check MOP match
                const instructionMopName = inst.display_mopx || inst.mopx || inst.mop_name;
                if (instructionMopName !== mopcall) {
                    console.log(`   ⏭️ Skipping non-trigger column ${inst.columnname} (${inst.source}) - MOP mismatch (${instructionMopName} vs ${mopcall})`);
                    continue;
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
            
            // Check if adjustment name exists in formulaMap
            if (!formulaMap.has(adjName)) {
                console.log(`   ⏭️ Skipping adjustment for ${inst.columnname} (${source}) because descx "${adjName}" not found in piaformula`);
                continue;
            }

            // Get operation from piaformula
            const calcType = formulaMap.get(adjName);

            // Accumulate to child or parent totals
            if (inst.source === 'child') {
                if (calcType === 'Add') {
                    childAdd += value;
                } else {
                    childSubtract += value;
                }
            } else {
                if (calcType === 'Add') {
                    parentAdd += value;
                } else {
                    parentSubtract += value;
                }
            }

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

        // ===== COMPUTE CHILD, PARENT, AND TOTALS =====
        const childSRP = cleanNumber(childRow.c13);
        const parentSRP = parentRow ? cleanNumber(parentRow.c13) : 0;
        const totalSRP = childSRP + parentSRP;

        const childNetSave = childSubtract - childAdd;
        const childPayOnly = childSRP - childNetSave;
        const childMonthly = childPayOnly / months;

        const parentNetSave = parentSubtract - parentAdd;
        const parentPayOnly = parentSRP - parentNetSave;
        const parentMonthly = parentPayOnly / months;

        const totalSubtract = childSubtract + parentSubtract;
        const totalAdd = childAdd + parentAdd;
        const totalNetSave = totalSubtract - totalAdd;
        const totalPayOnly = totalSRP - totalNetSave;
        const totalMonthly = totalPayOnly / months;

        // ===== BUILD RESPONSE WITH DEFAULT VALUES =====
        const adjustments = [];
        const totalsByArrangex = new Map();
        const netSaveByArrangex = new Map();
        const payOnlyByArrangex = new Map();
        const monthlyByArrangex = new Map();

        if (adjustmentsByArrangex.size === 0) {
            console.log(`   ℹ️ No adjustments found for arrangex ${targetArrangex}, using default values (PayOnly = SRP)`);
            totalsByArrangex.set(targetArrangex, { subtract: 0, add: 0 });
            netSaveByArrangex.set(targetArrangex, 0);
            payOnlyByArrangex.set(targetArrangex, totalSRP);
            monthlyByArrangex.set(targetArrangex, totalSRP / months);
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
                
                // Use totalSRP for payOnly calculation per arrangex
                const payOnly = totalSRP - netSave;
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

        // Also log child and parent breakdown
        console.log(`\n   CHILD BREAKDOWN:`);
        console.log(`      SRP: ₱${childSRP}`);
        console.log(`      Subtract: ₱${childSubtract}, Add: ₱${childAdd}, NetSave: ₱${childNetSave}, PayOnly: ₱${childPayOnly}, Monthly: ₱${childMonthly}`);
        if (parentRow) {
            console.log(`   PARENT BREAKDOWN:`);
            console.log(`      SRP: ₱${parentSRP}`);
            console.log(`      Subtract: ₱${parentSubtract}, Add: ₱${parentAdd}, NetSave: ₱${parentNetSave}, PayOnly: ₱${parentPayOnly}, Monthly: ₱${parentMonthly}`);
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
                    srp: totalSRP,  // total SRP (child + parent)
                    months,
                    hasMonthly,
                    totalsByArrangex: Object.fromEntries(totalsByArrangex),
                    netSaveByArrangex: Object.fromEntries(netSaveByArrangex),
                    payOnlyByArrangex: Object.fromEntries(payOnlyByArrangex),
                    monthlyByArrangex: Object.fromEntries(monthlyByArrangex),
                    // Top-level convenience fields
                    payOnly: totalPayOnly,
                    monthly: totalMonthly,
                    // Detailed breakdown
                    breakdown: {
                        child: {
                            srp: childSRP,
                            subtract: childSubtract,
                            add: childAdd,
                            netSave: childNetSave,
                            payOnly: childPayOnly,
                            monthly: childMonthly
                        },
                        parent: parentRow ? {
                            srp: parentSRP,
                            subtract: parentSubtract,
                            add: parentAdd,
                            netSave: parentNetSave,
                            payOnly: parentPayOnly,
                            monthly: parentMonthly
                        } : null
                    }
                },
                childRelevant  // <-- IMPORTANTE ITO PARA SA FRONTEND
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