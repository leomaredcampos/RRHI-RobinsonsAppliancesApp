// ========== backend/routes/piamobile/piamobile.helpers.js ==========
// SHARED HELPER FUNCTIONS FOR PIA MOBILE
// Contains: cleanNumber, formatCurrency, extractMonths, getCurrentDate
// Contains: getUserInfo, buildAccessConditions, getActivePiaControl, applyPiaControlRules, getActivePiamaintblRow
// ADDED: extractMonthsFromMOP, isCashMOP, extractArrangexFromCashMOP

import pkg from 'pg';
const { Pool } = pkg;
import db from "../../utils/database.js";

const pool = db;

// ========== NUMBER FORMATTING HELPERS ==========
export const cleanNumber = (val) => {
    if (!val || val === null || val === '') return 0;
    if (val === '-' || val === '—' || val === '–') return 0;
    const cleaned = String(val).replace(/[₱,]/g, '').trim();
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
};

export const formatCurrency = (num) => {
    if (!num && num !== 0) return '₱0.00';
    return `₱${num.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const extractMonths = (mopx) => {
    const match = mopx.match(/^(\d+)\s+mos/);
    return match ? parseInt(match[1]) : 0;
};

// ========== NEW MOP HELPER FUNCTIONS ==========
export const extractMonthsFromMOP = (mopString) => {
    if (!mopString || mopString === 'mopx') return 0;
    const match = mopString.match(/\d+/);
    return match ? parseInt(match[0]) : 0;
};

export const isCashMOP = (mopString) => {
    if (!mopString) return false;
    return mopString.toLowerCase().startsWith('cash / straight');
};

export const extractArrangexFromCashMOP = (mopString) => {
    if (!mopString) return 1;
    const match = mopString.match(/Cash\s*\/\s*Straight(?:\s+(\d+))?/i);
    return match && match[1] ? parseInt(match[1]) : 1;
};

export const getCurrentDate = () => {
    const now = new Date();
    return now.toISOString().split('T')[0];
};

// ========== USER INFO ==========
export const getUserInfo = async (email) => {
    try {
        if (!email || email.trim() === '') {
            console.log('⚠️ getUserInfo: No email provided');
            return null;
        }

        const cleanEmail = email.trim();
        console.log(`🔍 Looking for user with email: "${cleanEmail}"`);

        const result = await pool.query(
            `SELECT "EmailAddress", "StoreCode", "deptx", "itmail" 
             FROM accesstbl 
             WHERE LOWER(TRIM("EmailAddress")) = LOWER(TRIM($1))`,
            [cleanEmail]
        );

        if (result.rows.length > 0) {
            console.log('✅ User found:', {
                deptx: result.rows[0].deptx,
                storeCode: result.rows[0].StoreCode
            });
            return result.rows[0];
        }

        return null;
    } catch (error) {
        console.error('❌ Error in getUserInfo:', error);
        return null;
    }
};

// ========== BUILD ACCESS CONDITIONS ==========
export const buildAccessConditions = (userInfo) => {
    const conditions = [];
    const params = [];
    
    if (!userInfo) {
        return { condition: '1=1', params: [] };
    }
    
    if (userInfo.deptx) {
        conditions.push(`(ps.access1 = $1 OR ps.access2 = $1 OR ps.access3 = $1 OR ps.access4 = $1)`);
        params.push(userInfo.deptx.trim());
    }
    
    if (userInfo.StoreCode) {
        if (conditions.length > 0) {
            conditions.push(`OR ps.storecode = $${params.length + 1}`);
        } else {
            conditions.push(`ps.storecode = $1`);
        }
        params.push(userInfo.StoreCode.trim());
    }
    
    if (userInfo.EmailAddress) {
        if (conditions.length > 0) {
            conditions.push(`OR LOWER(TRIM(ps.omemail)) = LOWER(TRIM($${params.length + 1}))`);
        } else {
            conditions.push(`LOWER(TRIM(ps.omemail)) = LOWER(TRIM($1))`);
        }
        params.push(userInfo.EmailAddress.trim());
    }
    
    if (userInfo.itmail) {
        if (conditions.length > 0) {
            conditions.push(`OR LOWER(TRIM(ps.itmail)) = LOWER(TRIM($${params.length + 1}))`);
        } else {
            conditions.push(`LOWER(TRIM(ps.itmail)) = LOWER(TRIM($1))`);
        }
        params.push(userInfo.itmail.trim());
    }
    
    if (conditions.length === 0) {
        return { condition: '1=1', params: [] };
    }
    
    return {
        condition: `(${conditions.join(' ')})`,
        params
    };
};

// ========== GET ACTIVE PIACONTROL RULES ==========
export const getActivePiaControl = async () => {
    try {
        console.log(`🔍 Getting ALL active piacontrol rules (Deleted lang ang hindi kasama)`);
        
        const result = await pool.query(
            `SELECT showx, hidex 
             FROM piacontrol 
             WHERE writemade != 'Deleted'`
        );
        
        if (result.rows.length > 0) {
            console.log(`✅ Found ${result.rows.length} active piacontrol rules`);
            return result.rows;
        }
        
        console.log('⚠️ No active piacontrol found');
        return [];
        
    } catch (error) {
        console.error('❌ Error getting piacontrol:', error);
        return [];
    }
};

// ========== APPLY PIACONTROL RULES ==========
export const applyPiaControlRules = async (sku, promoTypes, piaControlRules) => {
    let rules = [];
    
    if (Array.isArray(piaControlRules)) {
        rules = piaControlRules;
    } else if (piaControlRules && typeof piaControlRules === 'object') {
        if (piaControlRules.showx && piaControlRules.hidex) {
            rules = [piaControlRules];
        }
    }
    
    if (rules.length === 0 || !promoTypes || promoTypes.length === 0) {
        return promoTypes;
    }
    
    console.log('🎯 Applying piacontrol rules per SKU:', sku);
    console.log(`   Total rules to process: ${rules.length}`);
    
    const toHide = new Set();
    
    for (let i = 0; i < rules.length; i++) {
        const rule = rules[i];
        const showPromo = rule.showx;
        const hidePromo = rule.hidex;
        
        if (!showPromo || !hidePromo) continue;
        
        console.log(`   📌 Rule ${i+1}: Show "${showPromo}" → Hide "${hidePromo}"`);
        
        const checkQuery = `
            SELECT 1 
            FROM piamaintbl 
            WHERE c9 = $1 
              AND promotype = $2
              AND startdate <= CURRENT_DATE
              AND enddate >= CURRENT_DATE
              AND statusx != 'deactivated'
            LIMIT 1
        `;
        
        try {
            const result = await pool.query(checkQuery, [sku, showPromo]);
            const isActive = result.rows.length > 0;
            
            if (isActive) {
                console.log(`      ➡️ Showx "${showPromo}" is ACTIVE for SKU ${sku} → hiding "${hidePromo}"`);
                toHide.add(hidePromo);
            } else {
                console.log(`      ➡️ Showx "${showPromo}" is NOT active for SKU ${sku} → keeping "${hidePromo}"`);
            }
        } catch (err) {
            console.error(`      ❌ Error checking showPromo ${showPromo}:`, err.message);
        }
    }
    
    const filteredPromoTypes = promoTypes.filter(pt => !toHide.has(pt));
    console.log('   Filtered promo types:', filteredPromoTypes);
    
    return filteredPromoTypes;
};

// ========== GET ACTIVE PIAMAINTBL ROW ==========
export const getActivePiamaintblRow = async (sku, promotype, c215 = null, c238 = null) => {
    let query = `
        SELECT * 
        FROM piamaintbl 
        WHERE c9 = $1 
          AND promotype = $2
    `;
    const params = [sku, promotype];
    let paramIndex = 3;
    
    if (c215) {
        query += ` AND c215 = $${paramIndex}`;
        params.push(c215);
        paramIndex++;
    }

    if (c238) {
        query += ` AND c238 = $${paramIndex}`;
        params.push(c238);
        paramIndex++;
    }
    
    query += `
          AND startdate <= CURRENT_DATE
          AND enddate >= CURRENT_DATE
          AND statusx != 'deactivated'
        ORDER BY promox DESC
        LIMIT 1
    `;
    
    const result = await pool.query(query, params);
    return result.rows[0] || null;
};

// Export pool for other modules to use
export { pool };