import express from 'express';
import pool from '../utils/database.js';

const router = express.Router();

// ==========================
// HELPER: UPDATE GROUPTBL WITH SELECTED APPS
// ==========================
async function updateGrouptbl(client, userEmail, selectedButtonNames) {
  const appsQuery = `
    SELECT DISTINCT ON ("appname") "appname", "buttonname"
    FROM apptbl
    WHERE "statusx" = 'Activated'
    AND "buttonname" IS NOT NULL
    AND "buttonname" != ''
    ORDER BY "appname", "buttonname"
  `;
  const appsResult = await client.query(appsQuery);
  
  const buttonToAppMap = {};
  const uniqueAppNames = [];
  
  appsResult.rows.forEach(row => {
    buttonToAppMap[row.buttonname] = row.appname;
    if (!uniqueAppNames.includes(row.appname)) {
      uniqueAppNames.push(row.appname);
    }
  });
  
  const allAppNames = uniqueAppNames;
  if (allAppNames.length === 0) return;

  const selectedAppNames = selectedButtonNames
    .map(btn => buttonToAppMap[btn])
    .filter((value, index, self) => value && self.indexOf(value) === index);

  const setClauses = [];
  const values = [userEmail];
  let paramIndex = 2;

  allAppNames.forEach(appName => {
    const value = selectedAppNames.includes(appName) ? 'Yes' : 'No';
    setClauses.push(`"${appName}" = $${paramIndex++}`);
    values.push(value);
  });

  const updateQuery = `
    UPDATE grouptbl
    SET ${setClauses.join(', ')}
    WHERE "emailx" = $1
    RETURNING "emailx"
  `;

  const updateResult = await client.query(updateQuery, values);

  if (updateResult.rowCount === 0) {
    const columns = ['emailx', ...allAppNames.map(app => `"${app}"`)];
    const placeholders = allAppNames.map((_, i) => `$${i + 2}`).join(', ');
    const insertQuery = `
      INSERT INTO grouptbl (${columns.join(', ')})
      VALUES ($1, ${placeholders})
    `;
    await client.query(insertQuery, values);
  }
}

// ==========================
// HELPER: GET CONTROLLED DEPARTMENTS NG ISANG WRITER
// ==========================
async function getControlledDepartments(writerEmail) {
  if (!writerEmail) return [];
  
  try {
    // 1. Kunin ang department ng writer
    const writerDeptQuery = `
      SELECT "deptx"
      FROM accesstbl 
      WHERE LOWER("EmailAddress") = LOWER($1)
      AND "userstatus" = 'Active'
      LIMIT 1
    `;
    const writerResult = await pool.query(writerDeptQuery, [writerEmail]);
    
    if (writerResult.rows.length === 0) return [];
    
    const writerDepartment = writerResult.rows[0].deptx;
    console.log('📝 Writer department retrieved');
    
    // 2. Kunin ang lahat ng department
    const allDeptQuery = `
      SELECT DISTINCT "deptx"
      FROM accesstbl 
      WHERE "deptx" IS NOT NULL AND "deptx" != ''
      AND "userstatus" = 'Active'
      ORDER BY "deptx"
    `;
    const allDeptResult = await pool.query(allDeptQuery);
    const allDepartments = allDeptResult.rows.map(row => row.deptx);
    
    // 3. Para sa bawat department, tingnan kung ang writerDepartment ay nasa access columns nila
    const controlledDepartments = [];
    
    for (const dept of allDepartments) {
      const accessQuery = `
        SELECT "access1", "access2", "access3", "access4"
        FROM accesstbl 
        WHERE "deptx" = $1
        AND "userstatus" = 'Active'
        AND (
          "access1" IS NOT NULL OR 
          "access2" IS NOT NULL OR 
          "access3" IS NOT NULL OR 
          "access4" IS NOT NULL
        )
        LIMIT 1
      `;
      const accessResult = await pool.query(accessQuery, [dept]);
      
      if (accessResult.rows.length > 0) {
        const access = accessResult.rows[0];
        const accessList = [
          access.access1,
          access.access2,
          access.access3,
          access.access4
        ].filter(val => val && val.trim() !== '');
        
        // Kung ang department ng writer ay nasa accessList ng department na ito,
        // ibig sabihin kontrolado niya ang department na ito
        if (accessList.includes(writerDepartment)) {
          controlledDepartments.push(dept);
        }
      }
    }
    
    console.log('✅ Writer controls departments');
    return controlledDepartments;
    
  } catch (error) {
    console.error('❌ Error getting controlled departments:', error);
    return [];
  }
}

// ==========================
// HELPER: GET WRITER DEPARTMENT
// ==========================
async function getWriterDepartment(writerEmail) {
  if (!writerEmail) return null;
  
  try {
    const writerDeptQuery = `
      SELECT "deptx"
      FROM accesstbl 
      WHERE LOWER("EmailAddress") = LOWER($1)
      AND "userstatus" = 'Active'
      LIMIT 1
    `;
    const writerResult = await pool.query(writerDeptQuery, [writerEmail]);
    
    if (writerResult.rows.length > 0) {
      return writerResult.rows[0].deptx;
    }
    return null;
  } catch (error) {
    console.error('❌ Error getting writer department:', error);
    return null;
  }
}

// ==========================
// GET CONTROLLED DEPARTMENTS - ENDPOINT
// ==========================
router.get('/controlled-departments', async (req, res) => {
  try {
    const { writerEmail } = req.query;
    
    if (!writerEmail) {
      return res.status(400).json({ 
        success: false, 
        message: 'writerEmail parameter is required' 
      });
    }
    
    const controlledDepts = await getControlledDepartments(writerEmail);
    
    const options = controlledDepts.map(dept => ({
      value: dept,
      label: dept
    }));
    
    return res.json({
      success: true,
      options: options,
      count: options.length
    });
    
  } catch (error) {
    console.error('❌ Error in controlled-departments:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Error fetching controlled departments', 
      error: error.message 
    });
  }
});

// ==========================
// CHECK IF EMAIL EXISTS IN ACCESSTBL
// ==========================
router.get('/check-email', async (req, res) => {
  try {
    const { email, writerEmail } = req.query;
    
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ success: false, message: 'Valid email parameter is required' });
    }
    
    // Validate writerEmail type
    const validWriterEmail = writerEmail && typeof writerEmail === 'string' ? writerEmail : null;
    
    console.log('🔍 Checking email');
    
    // Kunin ang controlled departments ng writer (kung may writerEmail)
    let controlledDepts = [];
    if (validWriterEmail) {
      controlledDepts = await getControlledDepartments(validWriterEmail);
    }
    
    // CHECK 1: Exact match in EmailAddress
    const queryEmail = `
      SELECT "EmailAddress", "UserAccount", "deptx", "StoreCode", "omemail", "omcode", "accessx"
      FROM accesstbl 
      WHERE LOWER("EmailAddress") = LOWER($1)
      AND "userstatus" = 'Active'
      LIMIT 1
    `;
    
    const emailResult = await pool.query(queryEmail, [email]);
    
    if (emailResult.rows.length > 0) {
      const userData = emailResult.rows[0];
      
      const storeQuery = `
        SELECT DISTINCT "StoreCode"
        FROM accesstbl 
        WHERE LOWER("EmailAddress") = LOWER($1)
        AND "userstatus" = 'Active'
        AND "StoreCode" IS NOT NULL AND "StoreCode" != ''
        ORDER BY "StoreCode"
      `;
      
      const storeResult = await pool.query(storeQuery, [email]);
      const storeCodes = storeResult.rows.map(row => row.StoreCode);
      
      const apps = userData.accessx 
        ? userData.accessx.split(',').map(app => app.trim()).filter(app => app !== '')
        : [];
      
      // Check kung may permission ang writer
      const targetDepartment = userData.deptx || "";
      const hasPermission = controlledDepts.includes(targetDepartment);
      
      return res.json({
        success: true,
        exists: true,
        isOmemailMatch: false,
        hasPermission: hasPermission,
        userData: {
          userCode: userData.UserAccount || "",
          originalUserCode: userData.UserAccount || "",
          userEmail: userData.EmailAddress,
          department: targetDepartment,
          storeCodes: storeCodes,
          apps: apps,
          omemail: userData.omemail,
          omcode: userData.omcode
        },
        message: hasPermission 
          ? 'Email already exists in system as primary user'
          : 'Email exists but you do not have permission to modify this user'
      });
    }
    
    // CHECK 2: Match in omemail field
    const queryOmemail = `
      SELECT "EmailAddress", "UserAccount", "deptx", "StoreCode", "omemail", "omcode", "accessx"
      FROM accesstbl 
      WHERE LOWER("omemail") = LOWER($1)
      AND "userstatus" = 'Active'
      LIMIT 1
    `;
    
    const omemailResult = await pool.query(queryOmemail, [email]);
    
    if (omemailResult.rows.length > 0) {
      const userData = omemailResult.rows[0];
      
      const storeQuery = `
        SELECT DISTINCT "StoreCode"
        FROM accesstbl 
        WHERE LOWER("omemail") = LOWER($1)
        AND "userstatus" = 'Active'
        AND "StoreCode" IS NOT NULL AND "StoreCode" != ''
        ORDER BY "StoreCode"
      `;
      
      const storeResult = await pool.query(storeQuery, [email]);
      const storeCodes = storeResult.rows.map(row => row.StoreCode);
      
      const apps = userData.accessx 
        ? userData.accessx.split(',').map(app => app.trim()).filter(app => app !== '')
        : [];
      
      const displayUserCode = userData.omcode || userData.UserAccount || "";
      const targetDepartment = userData.deptx || "";
      
      // Check kung may permission ang writer
      const hasPermission = controlledDepts.includes(targetDepartment);
      
      return res.json({
        success: true,
        exists: false,
        isOmemailMatch: true,
        hasPermission: hasPermission,
        userData: {
          userCode: displayUserCode,
          originalUserCode: userData.UserAccount || "",
          userEmail: email,
          department: targetDepartment,
          storeCodes: storeCodes,
          apps: apps,
          omemail: userData.omemail,
          omcode: userData.omcode
        },
        message: hasPermission
          ? 'Email found as omemail, can proceed with registration'
          : 'Email found as omemail but you do not have permission to modify this department'
      });
    }
    
    // New email - palaging may permission mag-register ng bagong user
    return res.json({
      success: true,
      exists: false,
      isOmemailMatch: false,
      hasPermission: true,
      userData: null,
      message: 'Email is new, proceed with registration'
    });
    
  } catch (error) {
    console.error('❌ Error checking email:', error);
    return res.status(500).json({ success: false, message: 'Database error', error: error.message });
  }
});

// ==========================
// GET APPLICATION OPTIONS - FILTERED BY WRITER'S DEPARTMENT ACCESS
// ==========================
router.get('/app-options', async (req, res) => {
  try {
    const { department, userEmail, writerEmail } = req.query;
    
    console.log('📋 Fetching application options');

    // 1. Kunin ang department ng writer (kung may writerEmail)
    let writerDepartment = null;
    if (writerEmail) {
      writerDepartment = await getWriterDepartment(writerEmail);
      console.log('📝 Writer department retrieved');
    }

    // 2. Kunin lahat ng apps mula apptbl kasama ang access columns
    const appsQuery = `
      SELECT "appname", "buttonname", "access1", "access2", "access3", "access4"
      FROM apptbl 
      WHERE "statusx" = 'Activated'
      AND "buttonname" IS NOT NULL AND "buttonname" != ''
      ORDER BY "buttonname"
    `;
    
    const appsResult = await pool.query(appsQuery);
    console.log('✅ Found active apps from apptbl');

    // 3. I-filter ang apps batay sa writerDepartment
    let filteredApps = appsResult.rows;
    if (writerDepartment) {
      filteredApps = appsResult.rows.filter(app => {
        const accessList = [
          app.access1,
          app.access2,
          app.access3,
          app.access4
        ].filter(val => val && val.trim() !== '');
        
        // Kung walang laman ang access columns, hindi ipapakita
        // Kung may laman, dapat nasa listahan ang writerDepartment
        return accessList.length === 0 ? false : accessList.includes(writerDepartment);
      });
      console.log('✅ After filtering by writer department');
    }

    // 4. Kunin ang checked apps (kung may userEmail)
    let checkedApps = [];
    if (userEmail) {
      try {
        const checkedAppsQuery = `
          SELECT a.buttonname
          FROM apptbl a
          JOIN (
            SELECT emailx, key AS appname, value
            FROM grouptbl, jsonb_each_text(to_jsonb(grouptbl) - 'emailx')
          ) g ON lower(a.appname) = lower(g.appname)
          WHERE a.statusx = 'Activated'
            AND lower(g.emailx) = lower($1)
            AND g.value = 'Yes'
        `;
        
        const checkedAppsResult = await pool.query(checkedAppsQuery, [userEmail]);
        checkedApps = checkedAppsResult.rows.map(row => row.buttonname);
        console.log('✅ Found checked apps for email');
      } catch (error) {
        console.error('Error in JSONB query, using fallback:', error);
        const fallbackQuery = `
          SELECT DISTINCT "appname"
          FROM grouptbl 
          WHERE LOWER("emailx") = LOWER($1)
          AND "statusx" = 'Yes'
          AND "appname" IS NOT NULL
        `;
        const fallbackResult = await pool.query(fallbackQuery, [userEmail]);
        checkedApps = fallbackResult.rows.map(row => row.appname);
        console.log('✅ Found checked apps (fallback) for email');
      }
    }
    
    // 5. Kunin ang existing apps ng user mula sa accessx (kung may userEmail)
    let userExistingApps = [];
    if (userEmail) {
      const userAppsQuery = `
        SELECT DISTINCT "accessx"
        FROM accesstbl 
        WHERE (LOWER("EmailAddress") = LOWER($1) OR LOWER("omemail") = LOWER($1))
        AND "userstatus" = 'Active'
        AND "accessx" IS NOT NULL AND "accessx" != ''
        LIMIT 1
      `;
      
      const userAppsResult = await pool.query(userAppsQuery, [userEmail]);
      if (userAppsResult.rows.length > 0) {
        const accessx = userAppsResult.rows[0].accessx;
        userExistingApps = accessx.split(',').map(app => app.trim()).filter(app => app !== '');
        console.log('✅ Found existing apps for user');
      }
    }

    // 6. I-convert sa option format
    const options = filteredApps.map(app => {
      const appName = app.buttonname;
      const isExistingUserApp = userExistingApps.includes(appName);
      const isCheckedForEmail = checkedApps.includes(appName);
      
      return {
        value: appName,
        label: appName,
        isMatched: isExistingUserApp || isCheckedForEmail,
        isExistingUserApp: isExistingUserApp,
        isCheckedForEmail: isCheckedForEmail
      };
    });
    
    // 7. I-sort: una ang mga naka-check, then alphabetically
    const sortedOptions = options.sort((a, b) => {
      if (a.isMatched && !b.isMatched) return -1;
      if (!a.isMatched && b.isMatched) return 1;
      return a.label.localeCompare(b.label);
    });
    
    console.log('✅ Sending app options to frontend');
    
    return res.json({
      success: true,
      options: sortedOptions,
      checkedCount: checkedApps.length,
      userExistingAppsCount: userExistingApps.length,
      count: sortedOptions.length,
      userExistingApps: userExistingApps
    });
    
  } catch (error) {
    console.error('❌ Error fetching app options:', error);
    return res.status(500).json({ success: false, message: 'Error fetching app options', error: error.message });
  }
});

// ==========================
// GET DEPARTMENT OPTIONS - FILTERED BY WRITER ACCESS
// ==========================
router.get('/department-options', async (req, res) => {
  try {
    const { writerEmail } = req.query;
    
    console.log('📋 Fetching department options');
    
    let options = [];
    
    if (writerEmail) {
      // Kung may writerEmail, i-filter ang departments na kontrolado niya
      const controlledDepts = await getControlledDepartments(writerEmail);
      options = controlledDepts.map(dept => ({
        value: dept,
        label: dept
      }));
    } else {
      // Kung walang writerEmail, ibalik ang lahat ng department (for backward compatibility)
      const allDeptQuery = `
        SELECT DISTINCT "deptx"
        FROM accesstbl 
        WHERE "deptx" IS NOT NULL AND "deptx" != ''
        AND "userstatus" = 'Active'
        ORDER BY "deptx"
      `;
      const allDeptResult = await pool.query(allDeptQuery);
      options = allDeptResult.rows.map(row => ({
        value: row.deptx,
        label: row.deptx
      }));
    }
    
    return res.json({
      success: true,
      options: options,
      count: options.length
    });
    
  } catch (error) {
    console.error('❌ Error fetching department options:', error);
    return res.status(500).json({ success: false, message: 'Error fetching department options', error: error.message });
  }
});

// ==========================
// GET USER DETAILS BY EMAIL
// ==========================
router.get('/user-details', async (req, res) => {
  try {
    const { email } = req.query;
    
    // Strict type validation for email parameter
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ 
        success: false, 
        message: 'Valid email parameter is required' 
      });
    }
    
    // Sanitize email input
    const cleanEmail = email.trim();
    
    if (cleanEmail.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email parameter cannot be empty' 
      });
    }
    
    console.log('🔍 Getting complete details for user');
    
    const query = `
      SELECT 
        "UserAccount", "EmailAddress", "deptx", "StoreCode", "accessx",
        "username", "status", "dateregistered", "omemail", "omcode"
      FROM accesstbl 
      WHERE (LOWER("EmailAddress") = LOWER($1) OR LOWER("omemail") = LOWER($1))
      AND "userstatus" = 'Active'
      ORDER BY CASE WHEN LOWER("EmailAddress") = LOWER($1) THEN 1 ELSE 2 END, "ID" DESC
      LIMIT 1
    `;
    
    const result = await pool.query(query, [cleanEmail]);
    
    if (result.rows.length === 0) {
      return res.json({ success: true, exists: false, message: 'User not found' });
    }
    
    const userData = result.rows[0];
    const isOmemailMatch = userData.EmailAddress?.toLowerCase() !== cleanEmail.toLowerCase();
    
    const storeQuery = `
      SELECT DISTINCT "StoreCode", COALESCE("StoreDescription", "StoreCode") as "StoreDescription"
      FROM accesstbl 
      WHERE (LOWER("EmailAddress") = LOWER($1) OR LOWER("omemail") = LOWER($1))
      AND "userstatus" = 'Active'
      AND "StoreCode" IS NOT NULL AND "StoreCode" != ''
      ORDER BY "StoreCode"
    `;
    
    const storeResult = await pool.query(storeQuery, [cleanEmail]);
    const storeCodes = storeResult.rows.map(row => row.StoreCode);
    
    const apps = userData.accessx 
      ? userData.accessx.split(',').map(app => app.trim()).filter(app => app !== '')
      : [];
    
    let checkedApps = [];
    try {
      const checkedAppsQuery = `
        SELECT DISTINCT a.buttonname
        FROM apptbl a
        JOIN (
          SELECT emailx, key AS appname, value
          FROM grouptbl, jsonb_each_text(to_jsonb(grouptbl) - 'emailx')
        ) g ON lower(a.appname) = lower(g.appname)
        WHERE a.statusx = 'Activated'
          AND lower(g.emailx) = lower($1)
          AND g.value = 'Yes'
      `;
      
      const checkedAppsResult = await pool.query(checkedAppsQuery, [cleanEmail]);
      checkedApps = checkedAppsResult.rows.map(row => row.buttonname);
    } catch (error) {
      console.error('Error getting checked apps:', error);
    }
    
    const displayUserCode = isOmemailMatch 
      ? (userData.omcode || userData.UserAccount || "")
      : (userData.UserAccount || "");
    
    return res.json({
      success: true,
      exists: true,
      isOmemailMatch: isOmemailMatch,
      userData: {
        userCode: displayUserCode,
        originalUserCode: userData.UserAccount,
        userEmail: isOmemailMatch ? cleanEmail : userData.EmailAddress,
        department: userData.deptx || "",
        storeCodes: storeCodes,
        apps: apps,
        checkedApps: checkedApps,
        registeredDate: userData.dateregistered,
        omemail: userData.omemail,
        omcode: userData.omcode
      }
    });
    
  } catch (error) {
    console.error('❌ Error getting user details:', error);
    return res.status(500).json({ success: false, message: 'Error getting user details', error: error.message });
  }
});

// ==========================
// GET STORE CODES FOR COMBO BOX
// ==========================
router.get('/store-options', async (req, res) => {
  try {
    const { userEmail } = req.query;
    
    console.log('📋 Fetching store options');
    
    const allStoresQuery = `
      SELECT DISTINCT "StoreCode", COALESCE("StoreDescription", "StoreCode") as "StoreDescription"
      FROM accesstbl 
      WHERE "StoreCode" IS NOT NULL AND "StoreCode" != ''
      AND "userstatus" = 'Active'
      ORDER BY "StoreCode"
    `;
    
    const allStoresResult = await pool.query(allStoresQuery);
    
    let matchedStores = [];
    if (userEmail) {
      const matchedQuery = `
        SELECT DISTINCT "StoreCode"
        FROM accesstbl 
        WHERE (LOWER("EmailAddress") = LOWER($1) OR LOWER("omemail") = LOWER($1))
        AND "userstatus" = 'Active'
        AND "StoreCode" IS NOT NULL AND "StoreCode" != ''
      `;
      
      const matchedResult = await pool.query(matchedQuery, [userEmail]);
      matchedStores = matchedResult.rows.map(row => row.StoreCode);
    }
    
    const options = allStoresResult.rows.map(row => ({
      value: row.StoreCode,
      label: `${row.StoreCode} - ${row.StoreDescription}`,
      isMatched: matchedStores.includes(row.StoreCode),
      matchType: matchedStores.includes(row.StoreCode) ? 'matched' : 'no_match'
    }));
    
    const sortedOptions = options.sort((a, b) => {
      if (a.isMatched && !b.isMatched) return -1;
      if (!a.isMatched && b.isMatched) return 1;
      return a.label.localeCompare(b.label);
    });
    
    return res.json({
      success: true,
      options: sortedOptions,
      matchedCount: matchedStores.length,
      count: sortedOptions.length
    });
    
  } catch (error) {
    console.error('❌ Error fetching store options:', error);
    return res.status(500).json({ success: false, message: 'Error fetching store options', error: error.message });
  }
});

// ==========================
// GET USER ACCESS COLUMNS (access1, access2, access3, access4)
// ==========================
router.get('/user-access', async (req, res) => {
  try {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email parameter is required' 
      });
    }
    
    console.log('🔍 Getting access columns');
    
    const query = `
      SELECT "access1", "access2", "access3", "access4"
      FROM accesstbl 
      WHERE LOWER("EmailAddress") = LOWER($1)
      AND "userstatus" = 'Active'
      LIMIT 1
    `;
    
    const result = await pool.query(query, [email]);
    
    if (result.rows.length === 0) {
      return res.json({
        success: true,
        hasAccess: false,
        message: 'User not found or inactive'
      });
    }
    
    const access = result.rows[0];
    const accessList = [
      access.access1,
      access.access2,
      access.access3,
      access.access4
    ].filter(value => value && value.trim() !== '');
    
    console.log('✅ Found access columns');
    
    return res.json({
      success: true,
      hasAccess: true,
      access: accessList,
      raw: access
    });
    
  } catch (error) {
    console.error('❌ Error getting user access:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Database error', 
      error: error.message 
    });
  }
});

// ==========================
// REGISTER NEW USER
// ==========================
router.post('/register-user', async (req, res) => {
  const client = await pool.connect();
  
  try {
    let {
      userCode,
      userEmail,
      department,
      storeCodes = [],
      apps = [],
      writerEmail,
      isOmemailMatch = false
    } = req.body;
    
    if (userCode && typeof userCode !== 'string') {
      return res.status(400).json({ success: false, message: 'Invalid userCode parameter' });
    }
    if (userEmail && typeof userEmail !== 'string') {
      return res.status(400).json({ success: false, message: 'Invalid userEmail parameter' });
    }
    if (department && typeof department !== 'string') {
      return res.status(400).json({ success: false, message: 'Invalid department parameter' });
    }
    if (writerEmail && typeof writerEmail !== 'string') {
      return res.status(400).json({ success: false, message: 'Invalid writerEmail parameter' });
    }
    
    userCode = typeof userCode === 'string' ? userCode.trim() : '';
    userEmail = typeof userEmail === 'string' ? userEmail.trim() : '';
    department = typeof department === 'string' ? department.trim() : '';
    writerEmail = typeof writerEmail === 'string' ? writerEmail.trim() : '';
    
    console.log('📝 Registering new user');
    
    if (!userCode || !userEmail || !department) {
      return res.status(400).json({
        success: false,
        message: 'User Code, Email, and Department are required'
      });
    }
    
    // Permission check: dapat kontrolado ng writer ang department na ito
    if (writerEmail) {
      const controlledDepts = await getControlledDepartments(writerEmail);
      if (!controlledDepts.includes(department)) {
        return res.status(403).json({
          success: false,
          message: `You don't have permission to register users in ${department} department`
        });
      }
    }
    
    await client.query('BEGIN');
    
    if (isOmemailMatch) {
      console.log('🔄 Converting omemail record to regular user');
      
      const checkOmemailQuery = `
        SELECT "ID", "StoreCode" 
        FROM accesstbl 
        WHERE LOWER("omemail") = LOWER($1)
        AND "userstatus" = 'Active'
      `;
      
      const existingRecords = await client.query(checkOmemailQuery, [userEmail]);
      
      if (existingRecords.rows.length > 0) {
        const accessString = apps.join(', ');
        
        for (const record of existingRecords.rows) {
          const updateQuery = `
            UPDATE accesstbl 
            SET 
              "EmailAddress" = $1,
              "UserAccount" = $2,
              "username" = $2,
              "deptx" = $3,
              "accessx" = $4,
              "dateregistered" = NOW(),
              "addby" = $5,
              "registraremail" = $6,
              "writermade" = 'Insertion',
              "omemail" = NULL
            WHERE "ID" = $7
          `;
          
          await client.query(updateQuery, [
            userEmail,
            userCode,
            department,
            accessString,
            'Insertion',
            writerEmail || userEmail,
            record.ID
          ]);
        }
      }
      
      await updateGrouptbl(client, userEmail, apps);
      
      const insertRegQuery = `
        INSERT INTO registrationtbl (
          "deptx", "storecode", "appx", "writeremail", "writemade", "datemade", "usercode", "is_omemail_conversion"
        ) VALUES ($1, $2, $3, $4, $5, NOW(), $6, true)
        RETURNING "id"
      `;
      
      await client.query(insertRegQuery, [
        department,
        storeCodes.join(', '),
        apps.join(', '),
        writerEmail || userEmail,
        'Insertion',
        userCode
      ]);
      
      await client.query('COMMIT');
      
      return res.json({
        success: true,
        message: 'User registered successfully (omemail converted)',
        data: {
          userCode,
          userEmail,
          department,
          storeCount: storeCodes.length,
          appCount: apps.length,
          isOmemailConversion: true
        }
      });
    }
    
    // REGULAR NEW USER REGISTRATION
    const emailCheckQuery = `
      SELECT "EmailAddress" 
      FROM accesstbl 
      WHERE LOWER("EmailAddress") = LOWER($1)
      LIMIT 1
    `;
    
    const emailCheckResult = await client.query(emailCheckQuery, [userEmail]);
    
    if (emailCheckResult.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        success: false,
        message: 'Email already exists in system as primary user',
        exists: true
      });
    }
    
    const insertedRecords = [];
    
    for (const storeCode of storeCodes) {
      const storeQuery = `
        SELECT "StoreDescription", "regionx", "bu"
        FROM accesstbl 
        WHERE "StoreCode" = $1 
        LIMIT 1
      `;
      
      const storeResult = await client.query(storeQuery, [storeCode]);
      const storeDescription = storeResult.rows[0]?.StoreDescription || storeCode;
      const regionx = storeResult.rows[0]?.regionx || '';
      const bu = storeResult.rows[0]?.bu || '';
      
      const accessString = apps.join(', ');
      
      const insertAccessQuery = `
        INSERT INTO accesstbl (
          "StoreCode", "StoreDescription", "UserAccount", "EmailAddress",
          "username", "deptx", "status", "userstatus", "dateregistered",
          "addby", "registraremail", "accessx", "groupx", "companyx",
          "usertype", "vendorstatus", "regionx", "bu", "otherdetail",
          "contactno", "access1", "access2", "access3", "access4",
          "itmail", "omemail", "omcode", "positionx", "writermade"
        ) VALUES (
          $1, $2, $3, $4, $5, $6, 'Active', 'Active', NOW(),
          $7, $8, $9, $10, 'Robinsons', 'User', 'Active',
          $11, $12, '', '', '', '', '', '',
          '', '', '', '', 'Insertion'
        )
        RETURNING "ID"
      `;
      
      const insertResult = await client.query(insertAccessQuery, [
        storeCode,
        storeDescription,
        userCode,
        userEmail,
        userCode,
        department,
        'Insertion',
        writerEmail || userEmail,
        accessString,
        department,
        regionx,
        bu
      ]);
      
      insertedRecords.push({
        storeCode,
        id: insertResult.rows[0].ID
      });
    }
    
    await updateGrouptbl(client, userEmail, apps);
    
    const insertRegQuery = `
      INSERT INTO registrationtbl (
        "deptx", "storecode", "appx", "writeremail", "writemade", "datemade", "usercode", "is_omemail_conversion"
      ) VALUES ($1, $2, $3, $4, $5, NOW(), $6, false)
      RETURNING "id"
    `;
    
    await client.query(insertRegQuery, [
      department,
      storeCodes.join(', '),
      apps.join(', '),
      writerEmail || userEmail,
      'Insertion',
      userCode
    ]);
    
    await client.query('COMMIT');
    
    console.log('✅ User registered successfully');
    
    return res.json({
      success: true,
      message: 'User registered successfully',
      data: {
        userCode,
        userEmail,
        department,
        storeCount: storeCodes.length,
        appCount: apps.length,
        insertedRecords: insertedRecords.length
      }
    });
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error registering user:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Error registering user',
      error: error.message
    });
  } finally {
    client.release();
  }
});

// ==========================
// UPDATE EXISTING USER PERMISSIONS
// ==========================
router.post('/update-user-permissions', async (req, res) => {
  const client = await pool.connect();
  
  try {
    let {
      userCode,
      userEmail,
      department,
      storeCodes = [],
      apps = [],
      writerEmail
    } = req.body;
    
    if (userCode && typeof userCode !== 'string') {
      return res.status(400).json({ success: false, message: 'Invalid userCode parameter' });
    }
    if (userEmail && typeof userEmail !== 'string') {
      return res.status(400).json({ success: false, message: 'Invalid userEmail parameter' });
    }
    if (department && typeof department !== 'string') {
      return res.status(400).json({ success: false, message: 'Invalid department parameter' });
    }
    if (writerEmail && typeof writerEmail !== 'string') {
      return res.status(400).json({ success: false, message: 'Invalid writerEmail parameter' });
    }
    
    userCode = typeof userCode === 'string' ? userCode.trim() : '';
    userEmail = typeof userEmail === 'string' ? userEmail.trim() : '';
    department = typeof department === 'string' ? department.trim() : '';
    writerEmail = typeof writerEmail === 'string' ? writerEmail.trim() : '';
    
    if (!userEmail || !userCode || !department) {
      return res.status(400).json({
        success: false,
        message: 'User Code, Email, and Department are required'
      });
    }
    
    if (storeCodes.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one store is required'
      });
    }
    
    console.log('🔄 Updating user data and permissions');
    
    // Kunin ang department ng user na io-update
    const getUserDeptQuery = `
      SELECT "deptx"
      FROM accesstbl 
      WHERE LOWER("EmailAddress") = LOWER($1)
      AND "userstatus" = 'Active'
      LIMIT 1
    `;
    const userDeptResult = await client.query(getUserDeptQuery, [userEmail]);
    
    if (userDeptResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const targetDepartment = userDeptResult.rows[0].deptx;
    
    // Permission check - dapat kontrolado ng writer ang BOTH old and new department
    if (writerEmail) {
      const controlledDepts = await getControlledDepartments(writerEmail);
      
      // Check old department
      if (!controlledDepts.includes(targetDepartment)) {
        return res.status(403).json({
          success: false,
          message: `You don't have permission to update users in ${targetDepartment} department`
        });
      }
      
      // Check new department (kung iba sa old)
      if (department !== targetDepartment && !controlledDepts.includes(department)) {
        return res.status(403).json({
          success: false,
          message: `You don't have permission to move users to ${department} department`
        });
      }
    }
    
    await client.query('BEGIN');
    
    const accessString = apps.join(', ');
    
    // 1. Kunin ang existing store codes ng user
    const existingStoresQuery = `
      SELECT "ID", "StoreCode"
      FROM accesstbl
      WHERE LOWER("EmailAddress") = LOWER($1)
      AND "userstatus" = 'Active'
    `;
    const existingStoresResult = await client.query(existingStoresQuery, [userEmail]);
    const existingStores = existingStoresResult.rows;
    
    console.log(`📊 Found ${existingStores.length} existing store records`);
    
    // 2. Identify stores to delete and stores to add
    const existingStoreCodes = existingStores.map(s => s.StoreCode);
    const storesToDelete = existingStores.filter(s => !storeCodes.includes(s.StoreCode));
    const storesToAdd = storeCodes.filter(sc => !existingStoreCodes.includes(sc));
    const storesToUpdate = existingStores.filter(s => storeCodes.includes(s.StoreCode));
    
    console.log(`🗑️ Deleting ${storesToDelete.length} stores`);
    console.log(`➕ Adding ${storesToAdd.length} stores`);
    console.log(`🔄 Updating ${storesToUpdate.length} stores`);
    
    // 3. Delete removed stores
    for (const store of storesToDelete) {
      const deleteQuery = `
        UPDATE accesstbl
        SET "userstatus" = 'Inactive'
        WHERE "ID" = $1
      `;
      await client.query(deleteQuery, [store.ID]);
    }
    
    // 4. Update existing stores
    for (const store of storesToUpdate) {
      const updateQuery = `
        UPDATE accesstbl 
        SET 
          "UserAccount" = $1,
          "username" = $1,
          "deptx" = $2,
          "groupx" = $2,
          "accessx" = $3,
          "dateregistered" = NOW(),
          "addby" = 'Update',
          "registraremail" = $4,
          "writermade" = 'Update'
        WHERE "ID" = $5
      `;
      
      await client.query(updateQuery, [
        userCode,
        department,
        accessString,
        writerEmail || userEmail,
        store.ID
      ]);
    }
    
    // 5. Insert new stores
    for (const storeCode of storesToAdd) {
      const storeQuery = `
        SELECT "StoreDescription", "regionx", "bu"
        FROM accesstbl 
        WHERE "StoreCode" = $1 
        LIMIT 1
      `;
      
      const storeResult = await client.query(storeQuery, [storeCode]);
      const storeDescription = storeResult.rows[0]?.StoreDescription || storeCode;
      const regionx = storeResult.rows[0]?.regionx || '';
      const bu = storeResult.rows[0]?.bu || '';
      
      const insertQuery = `
        INSERT INTO accesstbl (
          "StoreCode", "StoreDescription", "UserAccount", "EmailAddress",
          "username", "deptx", "status", "userstatus", "dateregistered",
          "addby", "registraremail", "accessx", "groupx", "companyx",
          "usertype", "vendorstatus", "regionx", "bu", "otherdetail",
          "contactno", "access1", "access2", "access3", "access4",
          "itmail", "omemail", "omcode", "positionx", "writermade"
        ) VALUES (
          $1, $2, $3, $4, $5, $6, 'Active', 'Active', NOW(),
          $7, $8, $9, $10, 'Robinsons', 'User', 'Active',
          $11, $12, '', '', '', '', '', '',
          '', '', '', '', 'Update'
        )
      `;
      
      await client.query(insertQuery, [
        storeCode,
        storeDescription,
        userCode,
        userEmail,
        userCode,
        department,
        'Update',
        writerEmail || userEmail,
        accessString,
        department,
        regionx,
        bu
      ]);
    }
    
    const updateResult = { rowCount: storesToUpdate.length + storesToAdd.length };
    
    // 6. Update grouptbl with selected apps
    
    await updateGrouptbl(client, userEmail, apps);
    
    // 7. Insert audit trail sa registrationtbl
    const insertRegQuery = `
      INSERT INTO registrationtbl (
        "deptx", "storecode", "appx", "writeremail", "writemade", "datemade", "usercode"
      ) VALUES ($1, $2, $3, $4, $5, NOW(), $6)
      RETURNING "id"
    `;
    
    await client.query(insertRegQuery, [
      department,
      storeCodes.join(', '),
      accessString,
      writerEmail || userEmail,
      'Update',
      userCode
    ]);
    
    await client.query('COMMIT');
    
    console.log('✅ Updated user data and permissions successfully');
    
    return res.json({
      success: true,
      message: 'User data and permissions updated successfully',
      data: {
        userCode,
        userEmail,
        department,
        storeCount: storeCodes.length,
        appCount: apps.length,
        updatedRecords: updateResult.rowCount,
        deletedStores: storesToDelete.length,
        addedStores: storesToAdd.length
      }
    });
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error updating user permissions:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Error updating user permissions',
      error: error.message
    });
  } finally {
    client.release();
  }
});

// ==========================
// GET REGISTRATION HISTORY
// ==========================
router.get('/registration-history', async (req, res) => {
  try {
    const { email } = req.query;
    
    // Strict type validation for email parameter
    let cleanEmail = null;
    
    if (email !== undefined && email !== null) {
      // Reject if not a string (could be array or object)
      if (typeof email !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Invalid email parameter type'
        });
      }
      
      // Sanitize and validate the string
      const trimmedEmail = email.trim();
      if (trimmedEmail.length > 0) {
        cleanEmail = trimmedEmail;
      }
    }
    
    console.log('📋 Fetching registration history');
    
    const params = [];
    let whereClause = '';
    
    if (cleanEmail !== null) {
      whereClause = ` AND (LOWER(r."writeremail") = LOWER($1) OR LOWER(a."EmailAddress") = LOWER($1))`;
      params.push(cleanEmail);
    }
    
    const query = `
      SELECT 
        r."id", r."deptx", r."storecode", r."appx", r."writeremail",
        r."writemade", r."datemade", r."usercode", r."is_omemail_conversion",
        a."EmailAddress"
      FROM registrationtbl r
      LEFT JOIN accesstbl a ON r."usercode" = a."UserAccount"
      WHERE 1=1${whereClause}
      ORDER BY r."datemade" DESC LIMIT 50
    `;
    
    const result = await pool.query(query, params);
    
    return res.json({
      success: true,
      data: result.rows,
      count: result.rows.length
    });
    
  } catch (error) {
    console.error('❌ Error fetching registration history:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching registration history',
      error: error.message
    });
  }
});

export default router;