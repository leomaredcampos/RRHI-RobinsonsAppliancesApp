// backend/routes/pc-view.routes.js
import express from 'express';
import pool from '../utils/database.js';

const router = express.Router();

// Helper function to get current date (DATE ONLY)
const getCurrentDate = () => {
  const now = new Date();
  return now.toISOString().split('T')[0]; // "2024-01-30"
};

// ========== GET ACTIVE PIACONTROL RULES ==========
const getActivePiaControl = async (currentDate) => {
  try {
    console.log(`🔍 Getting active piacontrol rules for date: ${currentDate}`);
    
    const result = await pool.query(
      `SELECT showx, hidex 
       FROM piacontrol 
       WHERE datemade::date <= $1::date
       ORDER BY datemade DESC 
       LIMIT 1`,
      [currentDate]
    );
    
    if (result.rows.length > 0) {
      console.log('✅ Active piacontrol found:', result.rows[0]);
      return result.rows[0];
    }
    
    console.log('⚠️ No active piacontrol found');
    return null;
    
  } catch (error) {
    console.error('❌ Error getting piacontrol:', error);
    return null;
  }
};

// ========== APPLY PIACONTROL RULES TO PROMO TYPES ==========
const applyPiaControlRules = (promoTypes, piaControl) => {
  if (!piaControl || !promoTypes || promoTypes.length === 0) {
    return promoTypes;
  }
  
  console.log('🎯 Applying piacontrol rules:');
  console.log('   Showx:', piaControl.showx);
  console.log('   Hidex:', piaControl.hidex);
  
  const showxArray = piaControl.showx ? piaControl.showx.split(',').map(s => s.trim()) : [];
  const hidexArray = piaControl.hidex ? piaControl.hidex.split(',').map(h => h.trim()) : [];
  
  const toHide = new Set();
  
  showxArray.forEach((show, index) => {
    if (promoTypes.includes(show)) {
      const hideForThisShow = hidexArray[index];
      if (hideForThisShow) {
        toHide.add(hideForThisShow);
        console.log(`   ➡️ Showx "${show}" is active, hiding "${hideForThisShow}"`);
      }
    }
  });
  
  const filteredPromoTypes = promoTypes.filter(pt => !toHide.has(pt));
  console.log('   Filtered promo types:', filteredPromoTypes);
  
  return filteredPromoTypes;
};

// ========== GET USER INFO ==========
const getUserInfo = async (email) => {
  try {
    if (!email || typeof email !== 'string' || email.trim() === '') {
      console.log('⚠️ getUserInfo: No email provided');
      return null;
    }

    const cleanEmail = email.trim();
    console.log(`🔍 Looking for user with email: "${cleanEmail}"`);

    let result = await pool.query(
      `SELECT "EmailAddress", "StoreCode", "deptx", "itmail" 
       FROM accesstbl 
       WHERE LOWER(TRIM("EmailAddress")) = LOWER(TRIM($1))`,
      [cleanEmail]
    );

    if (result.rows.length > 0) {
      console.log('✅ User found:', result.rows[0]);
      return result.rows[0];
    }

    console.log('❌ User NOT FOUND');
    return null;

  } catch (error) {
    console.error('❌ Error in getUserInfo:', error);
    return null;
  }
};

// ========== BUILD ACCESS CONDITIONS (para sa filter-options LANG) ==========
const buildAccessConditions = (userInfo) => {
  const conditions = [];
  const params = [];
  
  if (!userInfo) {
    return { condition: '1=0', params: [] };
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
    return { condition: '1=0', params: [] };
  }
  
  return {
    condition: `(${conditions.join(' ')})`,
    params
  };
};

// ============================================
// 1. GET DISTINCT VALUES FOR FILTER DROPDOWNS
// ============================================
router.get('/filter-options', async (req, res) => {
  try {
    const currentDate = getCurrentDate();
    const userEmail = req.headers['x-user-email'] || req.query.email;
    
    let accessCondition = { condition: '1=1', params: [] };
    let userInfo = null;
    
    const [userResult, piaControl] = await Promise.all([
      userEmail ? getUserInfo(userEmail) : Promise.resolve(null),
      getActivePiaControl(currentDate)
    ]);
    userInfo = userResult;
    if (userInfo) {
      accessCondition = buildAccessConditions(userInfo);
    }
    
    // Para sa store codes dropdown - gamit ang access condition
    let storeCodesQuery = `
      SELECT DISTINCT ps.storecode
      FROM piastorecode ps
      WHERE COALESCE(ps.writemade, '') <> 'deleted'
    `;
    
    let storeCodesParams = [];
    
    if (accessCondition.condition !== '1=1') {
      storeCodesQuery += ` AND ${accessCondition.condition}`;
      storeCodesParams = accessCondition.params;
    }
    
    storeCodesQuery += ` ORDER BY ps.storecode ASC`;
    
    const storeCodesResult = await pool.query(storeCodesQuery, storeCodesParams);
    
    // Para sa promo types
    let visiblePromoTypes = [];
    
    let promoTypesQuery = `
      SELECT DISTINCT ps.promotype
      FROM piastorecode ps
      WHERE COALESCE(ps.writemade, '') <> 'deleted'
    `;
    
    let promoTypesParams = [];
    
    if (accessCondition.condition !== '1=1') {
      promoTypesQuery += ` AND ${accessCondition.condition}`;
      promoTypesParams = accessCondition.params;
    }
    
    promoTypesQuery += ` ORDER BY ps.promotype ASC`;
    
    const promoTypesResult = await pool.query(promoTypesQuery, promoTypesParams);
    visiblePromoTypes = promoTypesResult.rows.map(row => row.promotype);
    
    if (piaControl) {
      visiblePromoTypes = applyPiaControlRules(visiblePromoTypes, piaControl);
    }
    
    // Para sa C9 options
    let c9Options = [];
    if (visiblePromoTypes.length > 0) {
      const c9Query = `
        SELECT DISTINCT pm.c9
        FROM piamaintbl pm
        WHERE $1::date BETWEEN pm.startdate::date AND pm.enddate::date
          AND COALESCE(pm.statusx, '') <> 'deactivated'
          AND COALESCE(pm.writemade, '') <> 'deleted'
          AND pm.c9 IS NOT NULL
          AND pm.c9 != ''
          AND pm.c9 != '-'
          AND pm.promotype = ANY($2::text[])
        ORDER BY pm.c9 ASC
      `;
      const c9Result = await pool.query(c9Query, [currentDate, visiblePromoTypes]);
      c9Options = c9Result.rows.map(row => row.c9);
    }
    
    const deptType = userInfo?.deptx || '';
    
    res.json({
      success: true,
      storeCodes: storeCodesResult.rows.map(row => row.storecode),
      promoTypes: visiblePromoTypes,
      c9Options: c9Options,
      currentDate: currentDate,
      deptType: deptType,
      piaControl: piaControl,
      userInfo: userInfo ? {
        email: userInfo.EmailAddress,
        storeCode: userInfo.StoreCode,
        deptx: userInfo.deptx,
        itmail: userInfo.itmail
      } : null,
      userEmail: userEmail || 'Not provided'
    });
    
  } catch (error) {
    console.error('❌ Error fetching filter options:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching filter options',
      error: error.message
    });
  }
});

// ============================================
// 2. GET C222 VALUES (INCLUDING C10 AND C11 FOR SEARCH)
// ============================================
router.get('/c222-options', async (req, res) => {
  try {
    const { storeCodes = '', promoNo = '', promoTypes = '', c9 = '' } = req.query;
    const userEmail = req.headers['x-user-email'] || req.query.email;
    const currentDate = getCurrentDate();
    
    let accessCondition = { condition: '1=1', params: [] };
    let userInfo = null;
    
    const [userResult, piaControl] = await Promise.all([
      userEmail ? getUserInfo(userEmail) : Promise.resolve(null),
      getActivePiaControl(currentDate)
    ]);
    userInfo = userResult;
    if (userInfo) {
      accessCondition = buildAccessConditions(userInfo);
    }
    
    // Kunin ang visible promo types
    let visiblePromoTypes = [];
    
    let promoTypesQuery = `
      SELECT DISTINCT ps.promotype
      FROM piastorecode ps
      WHERE COALESCE(ps.writemade, '') <> 'deleted'
    `;
    
    let promoTypesParams = [];
    
    if (accessCondition.condition !== '1=1') {
      promoTypesQuery += ` AND ${accessCondition.condition}`;
      promoTypesParams = accessCondition.params;
    }
    
    if (storeCodes && typeof storeCodes === 'string' && storeCodes.trim() !== '') {
      const storeCodeArray = storeCodes.split(',').map(code => typeof code === 'string' ? code.trim() : '').filter(code => code !== '');
      if (storeCodeArray.length > 0) {
        const placeholders = storeCodeArray.map((_, i) => `$${promoTypesParams.length + i + 1}`).join(',');
        promoTypesQuery += ` AND ps.storecode IN (${placeholders})`;
        promoTypesParams.push(...storeCodeArray);
      }
    }
    
    const promoTypesResult = await pool.query(promoTypesQuery, promoTypesParams);
    visiblePromoTypes = promoTypesResult.rows.map(row => row.promotype);
    
    if (piaControl) {
      visiblePromoTypes = applyPiaControlRules(visiblePromoTypes, piaControl);
    }
    
    if (visiblePromoTypes.length === 0) {
      return res.json({
        success: true,
        c222Values: [],
        count: 0,
        userEmail: userEmail || 'Not provided'
      });
    }
    
    // Apply additional promoTypes filter
    let finalPromoTypes = visiblePromoTypes;
    if (promoTypes && typeof promoTypes === 'string' && promoTypes.trim() !== '') {
      const selectedPromoTypes = promoTypes.split(',').map(t => typeof t === 'string' ? t.trim() : '').filter(t => t);
      finalPromoTypes = visiblePromoTypes.filter(pt => selectedPromoTypes.includes(pt));
    }
    
    if (finalPromoTypes.length === 0) {
      return res.json({
        success: true,
        c222Values: [],
        count: 0,
        userEmail: userEmail || 'Not provided'
      });
    }
    
    // Kunin ang C222 values PLUS C10 and C11 for search options
    const whereConditions = [];
    const queryParams = [];
    let paramIndex = 1;
    
    whereConditions.push(`$${paramIndex}::date BETWEEN pm.startdate::date AND pm.enddate::date`);
    queryParams.push(currentDate);
    paramIndex++;
    
    whereConditions.push(`COALESCE(pm.statusx, '') <> 'deactivated'`);
    whereConditions.push(`COALESCE(pm.writemade, '') <> 'deleted'`);
    whereConditions.push(`pm.promotype = ANY($${paramIndex}::text[])`);
    queryParams.push(finalPromoTypes);
    paramIndex++;
    
    if (promoNo && typeof promoNo === 'string' && promoNo.trim() !== '') {
      whereConditions.push(`pm.promono ILIKE $${paramIndex}`);
      queryParams.push(`%${promoNo}%`);
      paramIndex++;
    }
    
    if (c9 && typeof c9 === 'string' && c9.trim() !== '') {
      whereConditions.push(`pm.c9 = $${paramIndex}`);
      queryParams.push(c9);
      paramIndex++;
    }
    
    const whereClause = whereConditions.length > 0 
      ? `WHERE ${whereConditions.join(' AND ')}`
      : '';
    
    // Get all specification values (c10, c11, c222) for search dropdown
    const specQuery = `
      SELECT DISTINCT 
        COALESCE(NULLIF(NULLIF(NULLIF(NULLIF(pm.c10, ''), '-'), '0'), 'null'), '') as c10,
        COALESCE(NULLIF(NULLIF(NULLIF(NULLIF(pm.c11, ''), '-'), '0'), 'null'), '') as c11,
        COALESCE(NULLIF(NULLIF(NULLIF(NULLIF(pm.c222, ''), '-'), '0'), 'null'), '') as c222
      FROM piamaintbl pm
      ${whereClause}
      HAVING 
        COALESCE(NULLIF(NULLIF(NULLIF(NULLIF(pm.c10, ''), '-'), '0'), 'null'), '') != '' OR
        COALESCE(NULLIF(NULLIF(NULLIF(NULLIF(pm.c11, ''), '-'), '0'), 'null'), '') != '' OR
        COALESCE(NULLIF(NULLIF(NULLIF(NULLIF(pm.c222, ''), '-'), '0'), 'null'), '') != ''
    `;
    
    const result = await pool.query(specQuery, queryParams);
    
    // ========== BINAGO DITO: RAW VALUES LANG (WALANG "c10:", ETC.) ==========
    const specValues = [];
    result.rows.forEach(row => {
      if (row.c10 && row.c10 !== '') specValues.push(row.c10);  // dati may "c10: " prefix
      if (row.c11 && row.c11 !== '') specValues.push(row.c11);  // dati may "c11: " prefix
      if (row.c222 && row.c222 !== '') specValues.push(row.c222); // dati may "c222: " prefix
    });
    
    // Remove duplicates and sort
    const uniqueSpecValues = [...new Set(specValues)].sort();
    
    res.json({
      success: true,
      c222Values: uniqueSpecValues,
      count: uniqueSpecValues.length,
      userEmail: userEmail || 'Not provided'
    });
    
  } catch (error) {
    console.error('❌ ERROR in c222-options:', error);
    res.status(500).json({
      success: false,
      message: 'Database query error',
      error: error.message
    });
  }
});

// ============================================
// 3. MAIN PC VIEW DATA
// ============================================
router.get('/pc-data', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const rowsPerPage = 50;
    
    const {
      storeCodes = '',
      promoNo = '',
      promoTypes = '',
      c9 = '',
      c222 = '',
      status = '',
      sheetname = '',
      email = ''
    } = req.query;
    
    const currentDate = getCurrentDate();
    const userEmail = req.headers['x-user-email'] || email;
    
    // STEP 1 & 2: PARALLEL - getUserInfo + getPiaControl
    const [userInfo, piaControl] = await Promise.all([
      userEmail ? getUserInfo(userEmail) : Promise.resolve(null),
      getActivePiaControl(currentDate)
    ]);
    
    // STEP 3: BUILD THE QUERY
    let baseQuery = `
      SELECT 
        p.id,
        p.promono,
        p.promotype,
        p.c9,
        p.c10,
        p.c11,
        p.c222,
        TO_CHAR(p.startdate, 'YYYY-MM-DD') as startdate,
        TO_CHAR(p.enddate, 'YYYY-MM-DD') as enddate,
        p.sheetname,
        p.statusx,
        s.storecode
      FROM piamaintbl p
      JOIN piastorecode s
        ON s.promono::text = p.promono::text
       AND s.promotype::text = p.promotype::text
      WHERE COALESCE(p.writemade, '') <> 'deleted'
        AND COALESCE(s.writemade, '') <> 'deleted'
    `;
    
    // STEP 4: ADD STATUS FILTER
    if (status && status !== 'active') {
      if (status === 'deactivated') {
        baseQuery += ` AND p.statusx = 'deactivated'`;
      }
      // 'all' means no status filter
    } else {
      // Default to active only
      baseQuery += ` AND COALESCE(p.statusx, '') <> 'deactivated'`;
    }
    
    // STEP 5: ADD DATE FILTER
    baseQuery += ` AND CURRENT_DATE BETWEEN p.startdate AND p.enddate`;
    
    // STEP 6: ADD PIACONTROL EXCLUSION
    if (piaControl && piaControl.showx && piaControl.hidex) {
      baseQuery += `
        AND NOT EXISTS (
          SELECT 1
          FROM (
              SELECT q1.id
              FROM (
                  SELECT p.id, p.c9, p.promotype, c.showx, c.hidex
                  FROM piamaintbl p
                  JOIN piacontrol c
                    ON p.promotype = c.hidex
                  WHERE COALESCE(p.statusx, '') <> 'deactivated'
                    AND COALESCE(p.writemade, '') <> 'deleted'
                    AND COALESCE(c.writemade, '') <> 'deleted'
                    AND CURRENT_DATE BETWEEN p.startdate AND p.enddate
              ) q1
              JOIN (
                  SELECT p.c9, p.promotype, c.showx, c.hidex
                  FROM piamaintbl p
                  JOIN piacontrol c
                    ON c.showx = p.promotype
                  WHERE COALESCE(p.statusx, '') <> 'deactivated'
                    AND COALESCE(p.writemade, '') <> 'deleted'
                    AND COALESCE(c.writemade, '') <> 'deleted'
                    AND CURRENT_DATE BETWEEN p.startdate AND p.enddate
              ) q2
              ON q1.c9 = q2.c9
              AND q2.promotype = q1.showx
              AND q1.hidex = q2.hidex
          ) matched
          WHERE matched.id = p.id
        )
      `;
    }
    
    // STEP 7: ADD OTHER FILTERS (mula sa frontend)
    const queryParams = [];
    let paramIndex = 1;
    
    if (promoNo && promoNo.trim() !== '') {
      baseQuery += ` AND p.promono ILIKE $${paramIndex}`;
      queryParams.push(`%${promoNo}%`);
      paramIndex++;
    }
    
    if (promoTypes && promoTypes.trim() !== '') {
      const promoTypeArray = promoTypes.split(',').map(type => type.trim()).filter(type => type !== '');
      if (promoTypeArray.length > 0) {
        const placeholders = promoTypeArray.map(() => `$${paramIndex++}`).join(',');
        baseQuery += ` AND p.promotype IN (${placeholders})`;
        queryParams.push(...promoTypeArray);
      }
    }
    
    if (c9 && c9.trim() !== '') {
      baseQuery += ` AND p.c9 = $${paramIndex}`;
      queryParams.push(c9);
      paramIndex++;
    }
    
    // ========== BINAGO DITO: FILTER PARA SA SPECIFICATION (RAW VALUES) ==========
    if (c222 && c222.trim() !== '') {
      // Kung may prefix (c10:, c11:, c222:) – gagana pa rin ang dating logic
      if (c222.startsWith('c10:')) {
        const value = c222.substring(4).trim();
        baseQuery += ` AND p.c10 = $${paramIndex}`;
        queryParams.push(value);
        paramIndex++;
      } else if (c222.startsWith('c11:')) {
        const value = c222.substring(4).trim();
        baseQuery += ` AND p.c11 = $${paramIndex}`;
        queryParams.push(value);
        paramIndex++;
      } else if (c222.startsWith('c222:')) {
        const value = c222.substring(5).trim();
        baseQuery += ` AND p.c222 = $${paramIndex}`;
        queryParams.push(value);
        paramIndex++;
      } else {
        // Kung raw value (walang prefix) – hanapin sa lahat ng tatlong column
        baseQuery += ` AND (p.c10 = $${paramIndex} OR p.c11 = $${paramIndex} OR p.c222 = $${paramIndex})`;
        queryParams.push(c222);
        paramIndex++;
      }
    }
    
    if (sheetname && sheetname.trim() !== '') {
      baseQuery += ` AND p.sheetname = $${paramIndex}`;
      queryParams.push(sheetname);
      paramIndex++;
    }
    
    // STEP 8: ADD STORE CODE FILTER - KUNG MAY PINILI LANG SA FRONTEND
    if (storeCodes && storeCodes.trim() !== '') {
      const storeCodeArray = storeCodes.split(',').map(code => code.trim()).filter(code => code !== '');
      if (storeCodeArray.length > 0) {
        const placeholders = storeCodeArray.map(() => `$${paramIndex++}`).join(',');
        baseQuery += ` AND s.storecode IN (${placeholders})`;
        queryParams.push(...storeCodeArray);
      }
    }
    
    // STEP 9: COUNT then DATA (sequential)
    const offset = (page - 1) * rowsPerPage;
    
    const countQuery = `SELECT COUNT(*) as total FROM (${baseQuery}) as count_query`;
    const countResult = await pool.query(countQuery, queryParams);
    const totalRecords = parseInt(countResult.rows[0].total);
    
    const paginatedQuery = baseQuery + ` ORDER BY p.startdate DESC, p.promono DESC, s.storecode ASC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    const paginatedParams = [...queryParams, rowsPerPage, offset];
    const dataResult = await pool.query(paginatedQuery, paginatedParams);
    const data = dataResult.rows;
    
    res.json({
      success: true,
      data: data,
      pagination: {
        currentPage: page,
        totalRecords: totalRecords,
        totalPages: Math.ceil(totalRecords / rowsPerPage),
        fromRecord: offset + 1,
        toRecord: Math.min(offset + rowsPerPage, totalRecords),
        hasNextPage: offset + rowsPerPage < totalRecords,
        hasPrevPage: page > 1
      },
      filters: {
        storeCodes: storeCodes || 'All',
        promoNo: promoNo || 'Any',
        promoTypes: promoTypes || 'All',
        c9: c9 || 'Any',
        c222: c222 || 'Any',
        status: status || 'active',
        sheetname: sheetname || 'Any',
        currentDate: currentDate,
      },
      userInfo: userInfo ? {
        email: userInfo.EmailAddress,
        storeCode: userInfo.StoreCode,
        deptx: userInfo.deptx,
        itmail: userInfo.itmail
      } : null,
      deptType: userInfo?.deptx || '',
      piaControl: piaControl
    });
    
  } catch (error) {
    console.error('❌ Backend error:', error);
    res.status(500).json({
      success: false,
      message: 'Database error',
      error: error.message
    });
  }
});

// ============================================
// 4. GET C9 OPTIONS
// ============================================
router.get('/c9-options', async (req, res) => {
  try {
    const { storeCodes = '', promoNo = '', promoTypes = '', email = '' } = req.query;
    const userEmail = req.headers['x-user-email'] || email;
    const currentDate = getCurrentDate();
    
    let accessCondition = { condition: '1=1', params: [] };
    let userInfo = null;
    
    const [userResult, piaControl] = await Promise.all([
      userEmail ? getUserInfo(userEmail) : Promise.resolve(null),
      getActivePiaControl(currentDate)
    ]);
    userInfo = userResult;
    if (userInfo) {
      accessCondition = buildAccessConditions(userInfo);
    }
    
    // Kunin ang visible promo types
    let visiblePromoTypes = [];
    
    let promoTypesQuery = `
      SELECT DISTINCT ps.promotype
      FROM piastorecode ps
      WHERE COALESCE(ps.writemade, '') <> 'deleted'
    `;
    
    let promoTypesParams = [];
    
    if (accessCondition.condition !== '1=1') {
      promoTypesQuery += ` AND ${accessCondition.condition}`;
      promoTypesParams = accessCondition.params;
    }
    
    if (storeCodes && storeCodes.trim() !== '') {
      const storeCodeArray = storeCodes.split(',').map(code => code.trim()).filter(code => code !== '');
      if (storeCodeArray.length > 0) {
        const placeholders = storeCodeArray.map((_, i) => `$${promoTypesParams.length + i + 1}`).join(',');
        promoTypesQuery += ` AND ps.storecode IN (${placeholders})`;
        promoTypesParams.push(...storeCodeArray);
      }
    }
    
    const promoTypesResult = await pool.query(promoTypesQuery, promoTypesParams);
    visiblePromoTypes = promoTypesResult.rows.map(row => row.promotype);
    
    if (piaControl) {
      visiblePromoTypes = applyPiaControlRules(visiblePromoTypes, piaControl);
    }
    
    if (visiblePromoTypes.length === 0) {
      return res.json({
        success: true,
        c9Values: [],
        count: 0,
        userEmail: userEmail || 'Not provided'
      });
    }
    
    // Apply additional promoTypes filter
    let finalPromoTypes = visiblePromoTypes;
    if (promoTypes && promoTypes.trim() !== '') {
      const selectedPromoTypes = promoTypes.split(',').map(t => t.trim()).filter(t => t);
      finalPromoTypes = visiblePromoTypes.filter(pt => selectedPromoTypes.includes(pt));
    }
    
    if (finalPromoTypes.length === 0) {
      return res.json({
        success: true,
        c9Values: [],
        count: 0,
        userEmail: userEmail || 'Not provided'
      });
    }
    
    const whereConditions = [];
    const queryParams = [];
    let paramIndex = 1;
    
    whereConditions.push(`$${paramIndex}::date BETWEEN pm.startdate::date AND pm.enddate::date`);
    queryParams.push(currentDate);
    paramIndex++;
    
    whereConditions.push(`COALESCE(pm.statusx, '') <> 'deactivated'`);
    whereConditions.push(`COALESCE(pm.writemade, '') <> 'deleted'`);
    whereConditions.push(`pm.promotype = ANY($${paramIndex}::text[])`);
    queryParams.push(finalPromoTypes);
    paramIndex++;
    
    if (promoNo && promoNo.trim() !== '') {
      whereConditions.push(`pm.promono ILIKE $${paramIndex}`);
      queryParams.push(`%${promoNo}%`);
      paramIndex++;
    }
    
    const whereClause = whereConditions.length > 0 
      ? `WHERE ${whereConditions.join(' AND ')}`
      : '';
    
    const c9Query = `
      SELECT DISTINCT pm.c9
      FROM piamaintbl pm
      ${whereClause}
      AND pm.c9 IS NOT NULL
      AND pm.c9 != ''
      AND pm.c9 != '-'
      ORDER BY pm.c9 ASC
    `;
    
    const result = await pool.query(c9Query, queryParams);
    
    const c9Values = result.rows
      .map(row => row.c9)
      .filter(value => value && value !== '' && value !== '-');
    
    res.json({
      success: true,
      c9Values: c9Values,
      count: c9Values.length,
      userEmail: userEmail || 'Not provided'
    });
    
  } catch (error) {
    console.error('❌ ERROR in c9-options:', error);
    res.status(500).json({
      success: false,
      message: 'Database query error',
      error: error.message
    });
  }
});

// ============================================
// 5. GET SHEETNAME OPTIONS
// ============================================
router.get('/sheetname-options', async (req, res) => {
  try {
    const { storeCodes = '', promoNo = '', promoTypes = '', c9 = '', email = '' } = req.query;
    const userEmail = req.headers['x-user-email'] || email;
    const currentDate = getCurrentDate();
    
    let accessCondition = { condition: '1=1', params: [] };
    let userInfo = null;
    
    const [userResult, piaControl] = await Promise.all([
      userEmail ? getUserInfo(userEmail) : Promise.resolve(null),
      getActivePiaControl(currentDate)
    ]);
    userInfo = userResult;
    if (userInfo) {
      accessCondition = buildAccessConditions(userInfo);
    }
    
    // Kunin ang visible promo types
    let visiblePromoTypes = [];
    
    let promoTypesQuery = `
      SELECT DISTINCT ps.promotype
      FROM piastorecode ps
      WHERE COALESCE(ps.writemade, '') <> 'deleted'
    `;
    
    let promoTypesParams = [];
    
    if (accessCondition.condition !== '1=1') {
      promoTypesQuery += ` AND ${accessCondition.condition}`;
      promoTypesParams = accessCondition.params;
    }
    
    if (storeCodes && storeCodes.trim() !== '') {
      const storeCodeArray = storeCodes.split(',').map(code => code.trim()).filter(code => code !== '');
      if (storeCodeArray.length > 0) {
        const placeholders = storeCodeArray.map((_, i) => `$${promoTypesParams.length + i + 1}`).join(',');
        promoTypesQuery += ` AND ps.storecode IN (${placeholders})`;
        promoTypesParams.push(...storeCodeArray);
      }
    }
    
    const promoTypesResult = await pool.query(promoTypesQuery, promoTypesParams);
    visiblePromoTypes = promoTypesResult.rows.map(row => row.promotype);
    
    if (piaControl) {
      visiblePromoTypes = applyPiaControlRules(visiblePromoTypes, piaControl);
    }
    
    if (visiblePromoTypes.length === 0) {
      return res.json({
        success: true,
        sheetnameValues: [],
        count: 0,
        userEmail: userEmail || 'Not provided'
      });
    }
    
    // Apply additional promoTypes filter
    let finalPromoTypes = visiblePromoTypes;
    if (promoTypes && promoTypes.trim() !== '') {
      const selectedPromoTypes = promoTypes.split(',').map(t => t.trim()).filter(t => t);
      finalPromoTypes = visiblePromoTypes.filter(pt => selectedPromoTypes.includes(pt));
    }
    
    if (finalPromoTypes.length === 0) {
      return res.json({
        success: true,
        sheetnameValues: [],
        count: 0,
        userEmail: userEmail || 'Not provided'
      });
    }
    
    const whereConditions = [];
    const queryParams = [];
    let paramIndex = 1;
    
    whereConditions.push(`$${paramIndex}::date BETWEEN pm.startdate::date AND pm.enddate::date`);
    queryParams.push(currentDate);
    paramIndex++;
    
    whereConditions.push(`COALESCE(pm.statusx, '') <> 'deactivated'`);
    whereConditions.push(`COALESCE(pm.writemade, '') <> 'deleted'`);
    whereConditions.push(`pm.promotype = ANY($${paramIndex}::text[])`);
    queryParams.push(finalPromoTypes);
    paramIndex++;
    
    if (promoNo && promoNo.trim() !== '') {
      whereConditions.push(`pm.promono ILIKE $${paramIndex}`);
      queryParams.push(`%${promoNo}%`);
      paramIndex++;
    }
    
    if (c9 && c9.trim() !== '') {
      whereConditions.push(`pm.c9 = $${paramIndex}`);
      queryParams.push(c9);
      paramIndex++;
    }
    
    const whereClause = whereConditions.length > 0 
      ? `WHERE ${whereConditions.join(' AND ')}`
      : '';
    
    const sheetnameQuery = `
      SELECT DISTINCT pm.sheetname
      FROM piamaintbl pm
      ${whereClause}
      AND pm.sheetname IS NOT NULL
      AND pm.sheetname != ''
      AND pm.sheetname != '-'
      ORDER BY pm.sheetname ASC
    `;
    
    const result = await pool.query(sheetnameQuery, queryParams);
    
    const sheetnameValues = result.rows
      .map(row => row.sheetname)
      .filter(value => value && value !== '' && value !== '-');
    
    res.json({
      success: true,
      sheetnameValues: sheetnameValues,
      count: sheetnameValues.length,
      userEmail: userEmail || 'Not provided'
    });
    
  } catch (error) {
    console.error('❌ ERROR in sheetname-options:', error);
    res.status(500).json({
      success: false,
      message: 'Database query error',
      error: error.message
    });
  }
});

// ============================================
// 6. TEST DATABASE CONNECTION
// ============================================
router.get('/test-connection', async (req, res) => {
  
  try {
    const userEmail = req.headers['x-user-email'] || req.query.email;
    
    const testPiaQuery = `
      SELECT 
        COUNT(*) as total_active,
        MIN(startdate) as earliest_date,
        MAX(enddate) as latest_date,
        COUNT(DISTINCT c222) as unique_c222,
        COUNT(DISTINCT c9) as unique_c9,
        COUNT(DISTINCT c10) as unique_c10,
        COUNT(DISTINCT c11) as unique_c11
      FROM piamaintbl 
      WHERE COALESCE(statusx, '') <> 'deactivated'
        AND COALESCE(writemade, '') <> 'deleted'
        AND CURRENT_DATE BETWEEN startdate::date AND enddate::date
    `;
    
    const testStoreQuery = `
      SELECT 
        COUNT(*) as total_stores,
        COUNT(DISTINCT promono) as unique_promono,
        COUNT(DISTINCT sheetname) as unique_sheetname
      FROM piastorecode
    `;
    
    let userInfo = null;
    
    if (userEmail) {
      userInfo = await getUserInfo(userEmail);
    }
    
    const piaControl = await getActivePiaControl(getCurrentDate());
    
    const testJoinQuery = `
      SELECT COUNT(*) as joined_count
      FROM piamaintbl pm
      JOIN piastorecode ps
        ON CAST(ps.promono AS TEXT) = pm.promono
       AND ps.promotype = pm.promotype
       AND ps.sheetname = pm.sheetname
      WHERE COALESCE(pm.statusx, '') <> 'deactivated'
        AND COALESCE(pm.writemade, '') <> 'deleted'
        AND COALESCE(ps.writemade, '') <> 'deleted'
        AND CURRENT_DATE BETWEEN pm.startdate::date AND pm.enddate::date
    `;
    
    const [piaResult, storeResult, joinResult] = await Promise.all([
      pool.query(testPiaQuery),
      pool.query(testStoreQuery),
      pool.query(testJoinQuery)
    ]);
    
    res.json({
      success: true,
      message: "Database connection successful",
      userInfo: userInfo ? {
        email: userInfo.EmailAddress,
        storeCode: userInfo.StoreCode,
        deptx: userInfo.deptx,
        itmail: userInfo.itmail
      } : { message: "No user email provided" },
      piaControl: piaControl,
      tests: {
        piamaintbl: {
          totalActiveToday: piaResult.rows[0].total_active,
          dateRange: `${piaResult.rows[0].earliest_date} to ${piaResult.rows[0].latest_date}`,
          uniqueC10: piaResult.rows[0].unique_c10,
          uniqueC11: piaResult.rows[0].unique_c11,
          uniqueC222: piaResult.rows[0].unique_c222,
          uniqueC9: piaResult.rows[0].unique_c9
        },
        piastorecode: {
          totalStores: storeResult.rows[0].total_stores,
          uniquePromoNo: storeResult.rows[0].unique_promono,
          uniqueSheetName: storeResult.rows[0].unique_sheetname
        },
        joinTest: {
          joinedRecordsToday: joinResult.rows[0].joined_count
        }
      },
      dateLogic: {
        currentDate: getCurrentDate(),
        filter: "statusx <> 'deactivated' AND current date BETWEEN startdate AND enddate",
        joinCondition: "promono (cast as text) + promotype + sheetname",
        piaControlRule: piaControl ? `showx: ${piaControl.showx}, hidex: ${piaControl.hidex}` : 'No active piacontrol'
      }
    });
    
  } catch (error) {
    console.error('❌ Database test error:', error);
    res.status(500).json({
      success: false,
      message: 'Database connection failed',
      error: error.message
    });
  }
});

// ============================================
// 7. GET USER ACCESS SUMMARY
// ============================================
router.get('/user-access-summary', async (req, res) => {
  try {
    const userEmail = req.headers['x-user-email'] || req.query.email;
    
    if (!userEmail) {
      return res.status(400).json({
        success: false,
        message: "Email is required"
      });
    }
    
    const userInfo = await getUserInfo(userEmail);
    
    if (!userInfo) {
      return res.status(404).json({
        success: false,
        message: "User not found in accesstbl"
      });
    }
    
    const accessCondition = buildAccessConditions(userInfo);
    
    const countQuery = `
      SELECT 
        COUNT(*) as total_matches,
        COUNT(CASE WHEN access1 = $1 OR access2 = $1 OR access3 = $1 OR access4 = $1 THEN 1 END) as dept_matches,
        COUNT(CASE WHEN storecode = $2 THEN 1 END) as storecode_matches,
        COUNT(CASE WHEN LOWER(TRIM(omemail)) = LOWER(TRIM($3)) THEN 1 END) as omemail_matches,
        COUNT(CASE WHEN LOWER(TRIM(itmail)) = LOWER(TRIM($4)) THEN 1 END) as itmail_matches
      FROM piastorecode
      WHERE COALESCE(writemade, '') <> 'deleted'
        AND ${accessCondition.condition}
    `;
    
    const countParams = [
      userInfo.deptx || '',
      userInfo.StoreCode || '',
      userInfo.EmailAddress || '',
      userInfo.itmail || ''
    ];
    
    const countResult = await pool.query(countQuery, countParams);
    
    res.json({
      success: true,
      userInfo: {
        email: userInfo.EmailAddress,
        storeCode: userInfo.StoreCode,
        deptx: userInfo.deptx,
        itmail: userInfo.itmail
      },
      accessSummary: {
        totalMatches: countResult.rows[0].total_matches,
        deptMatches: countResult.rows[0].dept_matches,
        storecodeMatches: countResult.rows[0].storecode_matches,
        omemailMatches: countResult.rows[0].omemail_matches,
        itmailMatches: countResult.rows[0].itmail_matches,
        accessCondition: accessCondition.condition,
        accessParams: accessCondition.params
      },
      sequence: [
        "1. deptx matches access1/access2/access3/access4",
        "2. StoreCode matches storecode", 
        "3. Email matches omemail",
        "4. itmail matches itmail"
      ]
    });
    
  } catch (error) {
    console.error('Error getting user access summary:', error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
});

// ============================================
// 8. GET USER INFO FROM GROUPTBL
// ============================================
router.get('/user-info', async (req, res) => {
  
  try {
    const { email, module: modulex } = req.query;
    
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ 
        success: false, 
        message: "Email is required" 
      });
    }
    
    if (!modulex || typeof modulex !== 'string') {
      return res.status(400).json({ 
        success: false, 
        message: "Module name is required" 
      });
    }

    const cleanEmail = email.trim();
    const cleanModule = modulex.trim();
    
    const result = await pool.query(
      `SELECT 
        storecode as "StoreCode",
        storename as "StoreDescription",
        emailx as "EmailAddress",
        username,
        deptx,
        bu,
        regionx,
        accessx
      FROM grouptbl 
      WHERE LOWER(TRIM(emailx)) = LOWER(TRIM($1))
        AND LOWER(TRIM(modulex)) = LOWER(TRIM($2))
        AND COALESCE(LOWER(TRIM(writemade)), '') <> 'deleted'
      LIMIT 1`,
      [cleanEmail, cleanModule]
    );

    if (result.rows.length === 0) {
      
      const accesstblResult = await pool.query(
        `SELECT "StoreCode", "deptx", "bu", "regionx", "username"
         FROM accesstbl 
         WHERE LOWER(TRIM("EmailAddress")) = LOWER(TRIM($1))`,
        [cleanEmail]
      );

      if (accesstblResult.rows.length > 0) {
        const accesstblUser = accesstblResult.rows[0];
        
        const displayData = {
          StoreCode: accesstblUser.StoreCode || '',
          StoreDescription: '',
          EmailAddress: cleanEmail,
          username: accesstblUser.username || '',
          deptx: accesstblUser.deptx || '',
          bu: accesstblUser.bu || '',
          regionx: accesstblUser.regionx || '',
          accessx: ''
        };

        return res.json({ 
          success: true, 
          display: displayData,
          source: 'accesstbl-fallback'
        });
      }
      
      return res.status(404).json({ 
        success: false,
        message: "User not found" 
      });
    }

    const user = result.rows[0];
    
    const displayData = {
      StoreCode: user.StoreCode,
      StoreDescription: user.StoreDescription,
      EmailAddress: user.EmailAddress,
      username: user.username,
      deptx: user.deptx,
      bu: user.bu,
      regionx: user.regionx,
      accessx: user.accessx
    };

    res.json({ 
      success: true, 
      display: displayData,
      source: 'grouptbl'
    });
    
  } catch (err) {
    console.error("❌ Failed to fetch user info:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error: " + err.message 
    });
  }
});

// ============================================
// 9. GET PRODUCT TAG PRINT DATA
// ============================================
router.get('/product-tag-print', async (req, res) => {
  
  try {
    const { c9, promono, promotype, sheetname } = req.query;
    
    if (!c9 || !promono || !promotype) {
      return res.status(400).json({
        success: false,
        message: "Missing required parameters: c9, promono, promotype"
      });
    }
    
    const query = `
      SELECT 
        p.c9,
        p.c10,
        p.c11,
        p.c13,
        p.c222,
        p.freeitem,
        p.freedisplay
      FROM piamaintbl p
      WHERE p.c9 = $1
        AND p.promono = $2
        AND p.promotype = $3
        AND (p.sheetname = $4 OR $4 IS NULL OR $4 = '')
        AND COALESCE(p.writemade, '') <> 'deleted'
      LIMIT 1
    `;
    
    const result = await pool.query(query, [c9, promono, promotype, sheetname || null]);
    
    if (result.rows.length === 0) {
      return res.json({
        success: false,
        message: "Product not found"
      });
    }
    
    const product = result.rows[0];
    
    // Calculate promo price (10% off for example)
    const srp = parseFloat(product.c13) || 0;
    const promoPrice = srp * 0.9;
    const installment = promoPrice / 24;
    
    const responseData = {
      c9: product.c9,
      c10: product.c10,
      c11: product.c11,
      c13: srp.toFixed(2),
      c222: product.c222,
      freeItem: product.freeitem || '',
      freedisplay: product.freedisplay || '',
      promoPrice: promoPrice.toFixed(2),
      installment: installment.toFixed(2),
      computedInstallmentTerm: '24 Months'
    };
    
    res.json({
      success: true,
      data: responseData
    });
    
  } catch (error) {
    console.error('❌ Error fetching product tag data:', error);
    res.status(500).json({
      success: false,
      message: 'Database error',
      error: error.message
    });
  }
});

export default router;