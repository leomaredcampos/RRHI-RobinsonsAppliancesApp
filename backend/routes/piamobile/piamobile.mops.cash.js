// ========== backend/routes/piamobile/piamobile.mops.cash.js ==========
// CASH / STRAIGHT MOP HANDLING FOR PIA MOBILE
// Contains: Cash / Straight and Cash / Straight option 2 logic
// FIXED: Parent row check for Bundle items

import express from "express";
import { cleanNumber } from "./piamobile.helpers.js";

const router = express.Router();

/**
 * Check if row has cash values in relevant columns
 * @param {Object} row - Current row from piamaintbl
 * @param {Object} parentRow - Parent row (for Bundle items)
 * @param {Array} columnsWithValue - List of columns with values
 * @param {string} promotype - Promo type
 * @returns {Object} - { hasCashStraightValue, hasCashOption2Value, hasAnyCashValue }
 */
export const checkCashValues = (row, parentRow, columnsWithValue, promotype) => {
    let hasCashStraightValue = false;
    let hasCashOption2Value = false;
    
    // For Bundle items, check parent row first
    if (promotype === 'Bundle' && parentRow) {
        console.log(`   📦 Bundle item - checking parent row for cash values`);
        hasCashStraightValue = cleanNumber(parentRow.c15) > 0 || cleanNumber(parentRow.c16) > 0 || 
                               cleanNumber(parentRow.c256) > 0 || cleanNumber(parentRow.c257) > 0 ||
                               cleanNumber(parentRow.c202) > 0 || cleanNumber(parentRow.c203) > 0;
        
        hasCashOption2Value = cleanNumber(parentRow.c256) > 0 || cleanNumber(parentRow.c257) > 0 || 
                              cleanNumber(parentRow.c202) > 0 || cleanNumber(parentRow.c203) > 0;
        
        console.log(`      Parent cash values - Straight: ${hasCashStraightValue}, Option2: ${hasCashOption2Value}`);
    } else {
        // FOR ALL OTHER PROMO TYPES - check current row only
        hasCashStraightValue = columnsWithValue.includes('c15') || columnsWithValue.includes('c16') || 
                               columnsWithValue.includes('c256') || columnsWithValue.includes('c257') ||
                               columnsWithValue.includes('c202') || columnsWithValue.includes('c203');
        
        hasCashOption2Value = columnsWithValue.includes('c256') || columnsWithValue.includes('c257') || 
                              columnsWithValue.includes('c202') || columnsWithValue.includes('c203');
    }
    
    const hasAnyCashValue = hasCashStraightValue || hasCashOption2Value;
    
    console.log(`   🔍 Cash / Straight check: ${hasCashStraightValue} (c15/c16/c256/c257/c202/c203)`);
    console.log(`   🔍 Cash / Straight option 2 check: ${hasCashOption2Value} (c256/c257/c202/c203)`);
    console.log(`   🔍 Any Cash value: ${hasAnyCashValue}`);
    
    return { hasCashStraightValue, hasCashOption2Value, hasAnyCashValue };
};

/**
 * Process regular Cash / Straight MOP
 * @param {Array} cashStraightResult - Results from cash straight query
 * @param {boolean} hasAnyCashValue - Whether any cash value exists
 * @param {Object} row - Current row
 * @param {Object} parentRow - Parent row (for Bundle)
 * @param {string} promotype - Promo type
 * @param {Map} mopMap - Map to store MOPs
 */
export const processCashStraight = (cashStraightResult, hasAnyCashValue, row, parentRow, promotype, mopMap) => {
    for (const record of cashStraightResult.rows) {
        if (hasAnyCashValue) {
            if (record.stoperx) {
                // For Bundle, check stoperx in parent row if it exists there
                let stopperValue = 0;
                if (promotype === 'Bundle' && parentRow && parentRow[record.stoperx]) {
                    stopperValue = cleanNumber(parentRow[record.stoperx]);
                } else {
                    stopperValue = cleanNumber(row[record.stoperx]);
                }
                
                if (stopperValue <= 0) {
                    console.log(`   🚫 SKIPPED Cash / Straight (stoperx ${record.stoperx} = ${stopperValue})`);
                    continue;
                }
                console.log(`   ✅ Cash / Straight passed stoperx check (${record.stoperx} = ${stopperValue})`);
            }
            
            mopMap.set('Cash / Straight', {
                mop_name: 'Cash / Straight',
                months: 0,
                notapplied: record.notapplied
            });
            console.log(`   🆕 Added Cash / Straight`);
            break;
        }
    }
};

/**
 * Process Cash / Straight option 2 MOP
 * @param {Array} cashOption2Result - Results from cash option 2 query
 * @param {boolean} hasCashOption2Value - Whether option 2 cash value exists
 * @param {Object} row - Current row
 * @param {Object} parentRow - Parent row (for Bundle)
 * @param {string} promotype - Promo type
 * @param {Map} mopMap - Map to store MOPs
 */
export const processCashOption2 = (cashOption2Result, hasCashOption2Value, row, parentRow, promotype, mopMap) => {
    for (const record of cashOption2Result.rows) {
        if (hasCashOption2Value) {
            if (record.stoperx) {
                // For Bundle, check stoperx in parent row if it exists there
                let stopperValue = 0;
                if (promotype === 'Bundle' && parentRow && parentRow[record.stoperx]) {
                    stopperValue = cleanNumber(parentRow[record.stoperx]);
                } else {
                    stopperValue = cleanNumber(row[record.stoperx]);
                }
                
                if (stopperValue <= 0) {
                    console.log(`   🚫 SKIPPED Cash / Straight option 2 (stoperx ${record.stoperx} = ${stopperValue})`);
                    continue;
                }
                console.log(`   ✅ Cash / Straight option 2 passed stoperx check (${record.stoperx} = ${stopperValue})`);
            }
            
            mopMap.set('Cash / Straight option 2', {
                mop_name: 'Cash / Straight option 2',
                months: 0,
                notapplied: record.notapplied
            });
            console.log(`   🆕 Added Cash / Straight option 2`);
            break;
        }
    }
};

// Optional: Export a router if this file will have its own endpoint
// But for now, we're just exporting functions to be used by the main mops file
export default router;