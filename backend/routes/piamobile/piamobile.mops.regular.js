// ========== backend/routes/piamobile/piamobile.mops.regular.js ==========
// REGULAR PROMO TYPES MOP HANDLING FOR PIA MOBILE
// Contains: Processing for non-Bundle, non-Financing promo types
// FIXED: Duplicate prevention using Map

import express from "express";
import { cleanNumber, extractMonths } from "./piamobile.helpers.js";

const router = express.Router();

/**
 * Process regular MOPs from otherResult (non-cash, non-special)
 * @param {Array} otherResult - Results from other MOPs query
 * @param {Object} row - Current row from piamaintbl
 * @param {Map} mopMap - Map to store MOPs
 */
export const processRegularMOPs = (otherResult, row, mopMap) => {
    for (const record of otherResult.rows) {
        let mopName = null;
        let months = 0;
        let triggeredBy = record.triggeredby;
        
        const descx = record.descx || '';
        const mopx = record.mopx || '';
        
        // Check stoperx first
        if (record.stoperx) {
            const stopperValue = cleanNumber(row[record.stoperx]);
            if (stopperValue <= 0) {
                console.log(`   🚫 SKIPPED MOP for ${record.columnname} (stoperx ${record.stoperx} = ${stopperValue})`);
                continue;
            }
            console.log(`   ✅ MOP for ${record.columnname} passed stoperx check (${record.stoperx} = ${stopperValue})`);
        }
        
        // Check if triggered by another column
        if (triggeredBy && triggeredBy.trim() !== '') {
            const triggerValue = cleanNumber(row[triggeredBy]);
            
            if (triggerValue > 0 && mopx !== 'mopx') {
                months = triggerValue;
                mopName = `${months} mos. ${mopx}`;
                console.log(`   🔍 Trigger matched: ${triggeredBy}=${triggerValue} for ${mopx}`);
            }
        } else {
            // No trigger - use mopx directly
            if (mopx) {
                mopName = mopx;
                months = extractMonths(mopx);
                console.log(`   🔍 No trigger MOP: ${mopName} (${months} months)`);
            }
            else if (descx === 'Addon') {
                mopName = mopx;
                months = extractMonths(mopx);
            }
        }
        
        // Add to map if not duplicate
        if (mopName && !mopMap.has(mopName)) {
            mopMap.set(mopName, {
                mop_name: mopName,
                months: months,
                notapplied: record.notapplied
            });
            console.log(`   🆕 Added MOP: ${mopName}${months > 0 ? ` (${months} months)` : ''}`);
        } else if (mopName && mopMap.has(mopName)) {
            console.log(`   ⚠️ Skipping duplicate MOP: ${mopName} (already added)`);
        }
    }
};

/**
 * Process special MOPs from piaavailability (by triggeredby)
 * @param {Array} specialMOPsResult - Results from special MOPs query
 * @param {Object} row - Current row from piamaintbl
 * @param {string} promotype - Promo type
 * @param {Map} mopMap - Map to store MOPs
 */
export const processSpecialMOPs = (specialMOPsResult, row, promotype, mopMap) => {
    for (const specialMOP of specialMOPsResult.rows) {
        const mopName = specialMOP.mopx;
        const months = extractMonths(mopName);
        const triggerColumn = specialMOP.triggeredby;
        
        // Check stoperx first
        if (specialMOP.stoperx) {
            const stopperValue = cleanNumber(row[specialMOP.stoperx]);
            if (stopperValue <= 0) {
                console.log(`   🚫 SKIPPED special MOP ${mopName} (stoperx ${specialMOP.stoperx} = ${stopperValue})`);
                continue;
            }
            console.log(`   ✅ Special MOP ${mopName} passed stoperx check (${specialMOP.stoperx} = ${stopperValue})`);
        }
        
        const triggerValue = cleanNumber(row[triggerColumn]);
        
        if (triggerValue > 0) {
            // Check if duplicate
            if (!mopMap.has(mopName)) {
                // Check notapplied
                if (specialMOP.notapplied && specialMOP.notapplied === promotype) {
                    console.log(`   🚫 Skipping special MOP ${mopName} (notapplied=${specialMOP.notapplied} EQUAL to promotype)`);
                } else {
                    mopMap.set(mopName, {
                        mop_name: mopName,
                        months: months,
                        notapplied: specialMOP.notapplied
                    });
                    console.log(`   ✅ Added SPECIAL MOP: ${mopName} (triggeredby: ${triggerColumn} = ${triggerValue})`);
                    if (specialMOP.notapplied) {
                        console.log(`      notapplied=${specialMOP.notapplied} != promotype=${promotype} → applicable`);
                    } else {
                        console.log(`      notapplied is NULL → applicable to all`);
                    }
                }
            } else {
                console.log(`   ⚠️ Skipping duplicate special MOP: ${mopName} (already added from regular source)`);
            }
        } else {
            console.log(`   ⚠️ Skipping ${mopName} - trigger column ${triggerColumn} has no value (${triggerValue})`);
        }
    }
};

export default router;