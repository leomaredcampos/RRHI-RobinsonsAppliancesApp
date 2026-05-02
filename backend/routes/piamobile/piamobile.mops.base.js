// ========== backend/routes/piamobile/piamobile.mops.base.js ==========
// BASE/SHARED MOP FUNCTIONS FOR PIA MOBILE
// Contains: Common functions used by all MOP handlers
// FIXED: Column extraction, map sorting, and final MOP consolidation

import express from "express";
import { cleanNumber } from "./piamobile.helpers.js";

const router = express.Router();

/**
 * Extract columns with values from a row
 * @param {Object} row - Row from piamaintbl
 * @returns {Array} - Array of column names with values > 0
 */
export const getColumnsWithValue = (row) => {
    const columnsWithValue = [];
    for (const [colName, value] of Object.entries(row)) {
        if (!colName.startsWith('c')) continue;
        const cleaned = cleanNumber(value);
        if (cleaned > 0) {
            columnsWithValue.push(colName);
            console.log(`   ✅ ${colName} = ${value}`);
        }
    }
    return columnsWithValue;
};

/**
 * Consolidate MOPs from map into final array (with notapplied filtering)
 * @param {Map} mopMap - Map of MOPs
 * @param {string} promotype - Current promo type
 * @returns {Array} - Consolidated MOPs array
 */
export const consolidateMOPs = (mopMap, promotype) => {
    const consolidatedMOPs = [];
    
    for (const [_, value] of mopMap) {
        // Check notapplied filter
        if (value.notapplied && value.notapplied === promotype) {
            console.log(`   🚫 Skipping ${value.mop_name} (notapplied=${value.notapplied})`);
            continue;
        }
        
        consolidatedMOPs.push({
            mopcall: value.mop_name,
            months: value.months
        });
        console.log(`   ✅ Added MOP: ${value.mop_name}`);
    }
    
    return consolidatedMOPs;
};

/**
 * Sort MOPs in custom order: Cash/Straight first, then Option 2, then by months
 * @param {Array} mops - Array of MOP objects
 * @returns {Array} - Sorted MOPs
 */
export const sortMOPs = (mops) => {
    return mops.sort((a, b) => {
        if (a.mopcall === 'Cash / Straight') return -1;
        if (b.mopcall === 'Cash / Straight') return 1;
        if (a.mopcall === 'Cash / Straight option 2') return -1;
        if (b.mopcall === 'Cash / Straight option 2') return 1;
        return (a.months || 0) - (b.months || 0);
    });
};

/**
 * Log final MOPs for debugging
 * @param {Array} mops - Final MOPs array
 */
export const logFinalMOPs = (mops) => {
    console.log("📋 FINAL MOPS:", mops.map(m => m.mopcall).join(', '));
};

/**
 * Check if row exists and return appropriate response
 * @param {Object} row - Current row
 * @returns {Object|null} - Response object if no row, null otherwise
 */
export const checkRowExists = (row) => {
    if (!row) {
        return { success: true, found: false, message: "No active promotion found", availableMOPs: [] };
    }
    return null;
};

/**
 * Get stopper value with proper parent/child handling
 * @param {Object} record - Record with stoperx
 * @param {Object} row - Current row
 * @param {Object} parentRow - Parent row (for Bundle)
 * @param {string} promotype - Promo type
 * @returns {number} - Cleaned stopper value
 */
export const getStopperValue = (record, row, parentRow, promotype) => {
    if (!record.stoperx) return null;
    
    if (promotype === 'Bundle' && parentRow && parentRow[record.stoperx]) {
        return cleanNumber(parentRow[record.stoperx]);
    }
    return cleanNumber(row[record.stoperx]);
};

export default router;