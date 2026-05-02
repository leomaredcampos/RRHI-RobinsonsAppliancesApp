// ========== backend/routes/piamobile/piamobile.mops.financing.js ==========
// FINANCING-SPECIFIC MOP HANDLING FOR PIA MOBILE
// Contains: Financing MOP retrieval from piaavailability
// FIXED: Stopperx validation before adding MOPs

import express from "express";
import { pool, cleanNumber, extractMonths } from "./piamobile.helpers.js";

const router = express.Router();

/**
 * Get Financing MOPs from piaavailability table
 * @param {Object} row - Current row from piamaintbl
 * @returns {Array} - Array of financing MOP objects
 */
export const getFinancingMOPs = async (row) => {
    console.log(`   🔍 Fetching Financing MOPs from piaavailability`);
    
    const financingQuery = `
        SELECT mopx, columnname, stoperx
        FROM piaavailability 
        WHERE appliedto = 'Financing' 
          AND purposex = 'month indicator'
          AND mopx IS NOT NULL
        ORDER BY id
    `;
    
    const financingResult = await pool.query(financingQuery);
    const financingMOPs = [];
    
    for (const finMop of financingResult.rows) {
        const months = extractMonths(finMop.mopx);
        if (months <= 0) continue;
        
        if (finMop.stoperx) {
            const stopperValue = cleanNumber(row[finMop.stoperx]);
            console.log(`   🔍 Checking ${finMop.mopx}: stoperx=${finMop.stoperx} value=${stopperValue}`);
            
            if (stopperValue > 0) {
                financingMOPs.push(finMop);
                console.log(`   ✅ ADDED ${finMop.mopx} (may value ${stopperValue} sa ${finMop.stoperx})`);
            } else {
                console.log(`   🚫 SKIPPED ${finMop.mopx} (walang value sa ${finMop.stoperx})`);
            }
        } else {
            financingMOPs.push(finMop);
            console.log(`   ✅ ADDED ${finMop.mopx} (walang stoperx)`);
        }
    }
    
    console.log(`   🆕 Final Financing MOPs after stopperx check: ${financingMOPs.length}`);
    return financingMOPs;
};

/**
 * Add Financing MOPs to the MOP map (prevents duplicates)
 * @param {Array} financingMOPs - Array of financing MOP objects
 * @param {Map} mopMap - Map to store MOPs
 */
export const addFinancingMOPsToMap = (financingMOPs, mopMap) => {
    for (const finMop of financingMOPs) {
        const months = extractMonths(finMop.mopx);
        if (months > 0 && !mopMap.has(finMop.mopx)) {
            mopMap.set(finMop.mopx, {
                mop_name: finMop.mopx,
                months: months,
                notapplied: null
            });
            console.log(`   🆕 Added Financing MOP: ${finMop.mopx}`);
        } else if (months > 0 && mopMap.has(finMop.mopx)) {
            console.log(`   ⚠️ Skipping duplicate Financing MOP: ${finMop.mopx} (already added)`);
        }
    }
};

/**
 * Main function to process Financing MOPs
 * @param {Object} row - Current row from piamaintbl
 * @param {string} promotype - Promo type
 * @param {Map} mopMap - Map to store MOPs
 * @returns {Promise<void>}
 */
export const processFinancingMOPs = async (row, promotype, mopMap) => {
    if (promotype !== 'Financing') return;
    
    const financingMOPs = await getFinancingMOPs(row);
    addFinancingMOPsToMap(financingMOPs, mopMap);
};

export default router;