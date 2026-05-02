// piarules.js - COMPLETE BACKEND WITH EXCLUDED & CONTROL + MUTUAL EXCLUSION (ALL DIRECTIONS)
// ✅ FIXED: Pwede nang maging showx ang isang promotype kahit nasa hidex/controlx ng iba
import express from 'express';
import pool from "../utils/database.js";

const router = express.Router();

// ========== 1. GET ALL PROMOTYPES FROM PIASETUP - GROUPED BY CATEGORY ==========
router.get('/promotype-groups', async (req, res) => {
  try {
    console.log('📊 [POSTGRES] Fetching ALL promotype groups BY CATEGORY...');
    
    const query = `
      WITH promotype_data AS (
        SELECT 
          TRIM(promotype) as promotype,
          CASE 
            WHEN POSITION('_' IN TRIM(promotype)) > 0 THEN 
              UPPER(SPLIT_PART(TRIM(promotype), '_', 1))
            ELSE UPPER(SUBSTRING(TRIM(promotype) FROM 1 FOR 2))
          END as category
        FROM piasetup 
        WHERE promotype IS NOT NULL 
          AND TRIM(promotype) != ''
      ),
      grouped_counts AS (
        SELECT 
          category,
          promotype,
          COUNT(*) as count
        FROM promotype_data
        GROUP BY category, promotype
      )
      SELECT 
        gc.category,
        gc.promotype,
        gc.count,
        COUNT(*) OVER (PARTITION BY gc.category) as category_count
      FROM grouped_counts gc
      ORDER BY gc.category, gc.promotype
    `;
    
    const result = await pool.query(query);
    
    console.log(`✅ Found ${result.rows.length} promotype records`);
    
    const groupedByCategory = {};
    const allPromotypes = [];
    
    result.rows.forEach(row => {
      const category = row.category || 'OTHER';
      const promotype = row.promotype || '';
      const count = parseInt(row.count) || 1;
      const categoryCount = parseInt(row.category_count) || 0;
      
      if (!groupedByCategory[category]) {
        groupedByCategory[category] = {
          name: category,
          promotypes: [],
          count: 0
        };
      }
      
      groupedByCategory[category].promotypes.push({
        value: promotype,
        label: promotype,
        count: count
      });
      
      groupedByCategory[category].count = categoryCount;
      
      allPromotypes.push({
        value: promotype,
        label: promotype,
        count: count,
        category: category
      });
    });
    
    const categoryGroups = Object.values(groupedByCategory);
    categoryGroups.sort((a, b) => a.name.localeCompare(b.name));
    categoryGroups.forEach(category => {
      category.promotypes.sort((a, b) => a.value.localeCompare(b.value));
    });
    
    res.json({
      success: true,
      grouped: categoryGroups,
      promotypeList: allPromotypes,
      total: result.rows.length,
      categoryCount: categoryGroups.length,
      message: `Found ${categoryGroups.length} categories with ${result.rows.length} total promotypes`
    });
    
  } catch (error) {
    console.error('❌ POSTGRES Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error',
      error: error.message
    });
  }
});

// ========== 2. GET PROMOTYPES FOR LEFT PANEL - GROUPED BY CATEGORY ==========
router.get('/promotypes-for-left-panel', async (req, res) => {
  try {
    console.log('📊 [POSTGRES] Fetching promotypes for LEFT PANEL display (grouped by category)...');
    
    const query = `
      WITH promotype_data AS (
        SELECT DISTINCT
          TRIM(promotype) as promotype,
          CASE 
            WHEN POSITION('_' IN TRIM(promotype)) > 0 THEN 
              UPPER(SPLIT_PART(TRIM(promotype), '_', 1))
            ELSE UPPER(SUBSTRING(TRIM(promotype) FROM 1 FOR 2))
          END as category
        FROM piasetup 
        WHERE promotype IS NOT NULL 
          AND TRIM(promotype) != ''
      )
      SELECT 
        category,
        promotype
      FROM promotype_data
      ORDER BY category, promotype
    `;
    
    const result = await pool.query(query);
    
    console.log(`✅ Found ${result.rows.length} UNIQUE promotypes for LEFT PANEL`);
    
    const groupedByCategory = {};
    
    result.rows.forEach(row => {
      const category = row.category || 'OTHER';
      const promotype = row.promotype || '';
      
      if (!groupedByCategory[category]) {
        groupedByCategory[category] = {
          name: category,
          promotypes: []
        };
      }
      
      groupedByCategory[category].promotypes.push({
        value: promotype,
        label: promotype
      });
    });
    
    const categoryGroups = Object.values(groupedByCategory);
    categoryGroups.sort((a, b) => a.name.localeCompare(b.name));
    categoryGroups.forEach(category => {
      category.promotypes.sort((a, b) => a.value.localeCompare(b.value));
    });
    
    res.json({
      success: true,
      grouped: categoryGroups,
      totalUnique: result.rows.length,
      categoryCount: categoryGroups.length,
      message: `Found ${categoryGroups.length} categories with ${result.rows.length} unique promotypes for LEFT PANEL`
    });
    
  } catch (error) {
    console.error('❌ Error fetching promotypes for left panel:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error fetching promotypes for left panel',
      error: error.message
    });
  }
});

// ========== 3. GET ALL PROMOTYPES FOR NEW PRIORITY ==========
// ✅ FIXED: Hindi na sine-filter ang mga promotype na nasa hidex/controlx ng iba
router.get('/available-for-priority', async (req, res) => {
  try {
    console.log('📊 [POSTGRES] Fetching ALL promotypes for Priority selection...');
    
    const query = `
      SELECT DISTINCT TRIM(promotype) as promotype
      FROM piasetup 
      WHERE promotype IS NOT NULL 
        AND TRIM(promotype) != ''
      ORDER BY promotype
    `;
    
    const result = await pool.query(query);
    
    console.log(`✅ Found ${result.rows.length} promotypes available for NEW Priority`);
    
    const availablePromotypes = result.rows.map(row => ({
      value: row.promotype,
      label: row.promotype
    }));
    
    res.json({
      success: true,
      availablePromotypes: availablePromotypes,
      totalAvailable: availablePromotypes.length,
      message: `Found ${availablePromotypes.length} promotypes available for NEW Priority`
    });
    
  } catch (error) {
    console.error('❌ Error getting promotypes for priority:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error getting promotypes',
      error: error.message
    });
  }
});

// ========== 4. GET AVAILABLE PROMOTYPES FOR EXCLUDED (with MUTUAL EXCLUSION check - ALL DIRECTIONS) ==========
router.get('/available-for-excluded', async (req, res) => {
  try {
    const { selectedPriority } = req.query;
    
    if (!selectedPriority || typeof selectedPriority !== 'string' || selectedPriority.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Selected Priority is required'
      });
    }
    
    console.log(`📊 [POSTGRES] Getting available promotypes for Excluded for Priority`);

    const query = `
      WITH all_promos AS (
        SELECT DISTINCT TRIM(promotype) as promotype
        FROM piasetup 
        WHERE promotype IS NOT NULL 
          AND TRIM(promotype) != ''
          AND TRIM(promotype) != $1
      ),
      already_related_to_priority AS (
        SELECT DISTINCT TRIM(hidex) as promotype
        FROM piacontrol 
        WHERE showx = $1 
          AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
          AND hidex IS NOT NULL
          AND TRIM(hidex) != ''
        UNION
        SELECT DISTINCT TRIM(controlx) as promotype
        FROM piacontrol 
        WHERE showx = $1 
          AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
          AND controlx IS NOT NULL
          AND TRIM(controlx) != ''
      ),
      priority_in_others_list AS (
        SELECT DISTINCT TRIM(showx) as promotype
        FROM piacontrol 
        WHERE (writemade IS NULL OR LOWER(writemade) != 'deleted')
          AND (
            hidex IS NOT NULL AND TRIM(hidex) != '' AND $1 = ANY(STRING_TO_ARRAY(TRIM(BOTH ' ' FROM hidex), ','))
            OR
            controlx IS NOT NULL AND TRIM(controlx) != '' AND $1 = ANY(STRING_TO_ARRAY(TRIM(BOTH ' ' FROM controlx), ','))
          )
      )
      SELECT a.promotype
      FROM all_promos a
      WHERE NOT EXISTS (SELECT 1 FROM already_related_to_priority r WHERE r.promotype = a.promotype)
        AND NOT EXISTS (SELECT 1 FROM priority_in_others_list o WHERE o.promotype = a.promotype)
      ORDER BY a.promotype
    `;
    
    const result = await pool.query(query, [selectedPriority.trim()]);
    
    console.log(`✅ Found available promotypes for Excluded`);
    
    const relatedToPriorityQuery = `
      SELECT DISTINCT TRIM(hidex) as promotype
      FROM piacontrol 
      WHERE showx = $1 
        AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
        AND hidex IS NOT NULL
        AND TRIM(hidex) != ''
      UNION
      SELECT DISTINCT TRIM(controlx) as promotype
      FROM piacontrol 
      WHERE showx = $1 
        AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
        AND controlx IS NOT NULL
        AND TRIM(controlx) != ''
    `;
    const relatedResult = await pool.query(relatedToPriorityQuery, [selectedPriority.trim()]);
    const relatedPromotypes = relatedResult.rows.map(row => row.promotype);
    
    const priorityInOthersQuery = `
      SELECT DISTINCT TRIM(showx) as promotype
      FROM piacontrol 
      WHERE (writemade IS NULL OR LOWER(writemade) != 'deleted')
        AND (
          hidex IS NOT NULL AND TRIM(hidex) != '' AND $1 = ANY(STRING_TO_ARRAY(TRIM(BOTH ' ' FROM hidex), ','))
          OR
          controlx IS NOT NULL AND TRIM(controlx) != '' AND $1 = ANY(STRING_TO_ARRAY(TRIM(BOTH ' ' FROM controlx), ','))
        )
    `;
    const priorityInOthersResult = await pool.query(priorityInOthersQuery, [selectedPriority.trim()]);
    const priorityInOthers = priorityInOthersResult.rows.map(row => row.promotype);
    
    const availablePromotypes = result.rows.map(row => {
      const isRelated = relatedPromotypes.includes(row.promotype);
      const isPriorityInOthers = priorityInOthers.includes(row.promotype);
      
      return {
        value: row.promotype,
        label: row.promotype,
        cannotHide: isRelated || isPriorityInOthers,
        alreadyHidden: false,
        alreadyControlled: false,
        warning: isPriorityInOthers ? `⚠️ "${selectedPriority}" is already in the list of this promotype` : 
                isRelated ? `⚠️ Already related to "${selectedPriority}"` : null
      };
    });
    
    res.json({
      success: true,
      availablePromotypes: availablePromotypes,
      totalAvailable: availablePromotypes.length,
      selectedPriority: selectedPriority,
      relatedPromotypes: relatedPromotypes,
      priorityInOthers: priorityInOthers,
      message: `Found ${availablePromotypes.length} promotypes available for Excluded for "${selectedPriority}"`
    });
    
  } catch (error) {
    console.error('❌ Error getting available promotypes for excluded:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error getting available promotypes',
      error: error.message
    });
  }
});

// ========== 5. CHECK IF PROMOTYPE CAN BE SHOWX ==========
// ✅ FIXED: Pwede na lahat ng promotype maging showx (walang restriction)
router.get('/can-be-showx', async (req, res) => {
  try {
    const { promotype } = req.query;
    
    if (!promotype || typeof promotype !== 'string' || promotype.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Promotype is required'
      });
    }
    
    console.log(`📊 [POSTGRES] Checking if promotype can be showx`);
    
    // ✅ PAYAGAN NA LAHAT - WALA NANG RESTRICTION
    res.json({
      success: true,
      promotype: promotype,
      canBeShowx: true, // <-- PALAGING TRUE
      isShowx: false,
      message: `"${promotype}" can be used as Priority`
    });
    
  } catch (error) {
    console.error('❌ Error checking if promotype can be showx:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error checking promotype',
      error: error.message
    });
  }
});

// ========== 6. CHECK CHRONOLOGY BETWEEN TWO PROMOTYPES (for frontend display only) ==========
router.get('/check-chronology', async (req, res) => {
  try {
    const { promotype1, promotype2 } = req.query;
    
    if (!promotype1 || !promotype2 || typeof promotype1 !== 'string' || typeof promotype2 !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Both promotypes are required'
      });
    }
    
    console.log(`📊 [POSTGRES] Checking chronology between promotypes`);
    
    const query = `
      WITH promotype1_records AS (
        SELECT MIN(datemade) as first_date
        FROM piacontrol 
        WHERE (writemade IS NULL OR LOWER(writemade) != 'deleted')
          AND showx = $1
      ),
      promotype2_records AS (
        SELECT MIN(datemade) as first_date
        FROM piacontrol 
        WHERE (writemade IS NULL OR LOWER(writemade) != 'deleted')
          AND showx = $2
      )
      SELECT 
        $1 as promotype1,
        $2 as promotype2,
        (SELECT first_date FROM promotype1_records) as promotype1_first_date,
        (SELECT first_date FROM promotype2_records) as promotype2_first_date,
        CASE 
          WHEN (SELECT first_date FROM promotype1_records) IS NULL THEN 'promotype2_earlier'
          WHEN (SELECT first_date FROM promotype2_records) IS NULL THEN 'promotype1_earlier'
          WHEN (SELECT first_date FROM promotype1_records) < (SELECT first_date FROM promotype2_records) THEN 'promotype1_earlier'
          ELSE 'promotype2_earlier'
        END as chronology
    `;
    
    const result = await pool.query(query, [promotype1.trim(), promotype2.trim()]);
    
    res.json({
      success: true,
      promotype1: promotype1,
      promotype2: promotype2,
      promotype1FirstDate: result.rows[0].promotype1_first_date,
      promotype2FirstDate: result.rows[0].promotype2_first_date,
      chronology: result.rows[0].chronology,
      promotype1IsEarlier: result.rows[0].chronology === 'promotype1_earlier',
      promotype2IsEarlier: result.rows[0].chronology === 'promotype2_earlier',
      message: `Chronology check: ${promotype1} ${result.rows[0].chronology === 'promotype1_earlier' ? 'was created before' : 'was created after or same time as'} ${promotype2}`
    });
    
  } catch (error) {
    console.error('❌ Error checking chronology:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error checking chronology',
      error: error.message
    });
  }
});

// ========== 7. SAVE TO PIACONTROL (NEW PRIORITY WITH HIDEX) - WITH MUTUAL EXCLUSION ==========
// ✅ FIXED: Inalis ang validation na nagbabawal sa pagiging showx
router.post('/save-piacontrol', async (req, res) => {
  try {
    const { showx, hidex, writeremail } = req.body;
    
    console.log('💾 [POSTGRES] Saving to piacontrol:', { 
      showx, 
      hidex: hidex ? (Array.isArray(hidex) ? hidex.length : 1) : 0, 
      writeremail 
    });
    
    if (!showx || typeof showx !== 'string' || showx.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Showx (promotype) is required'
      });
    }
    
    if (!writeremail || typeof writeremail !== 'string' || writeremail.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Writer email is required'
      });
    }
    
    // ✅ INALIS ANG CHECK NA NAGBABAWAL KUNG NASA HIDEX/CONTROLX NG IBA
    
    let hidexArray = [];
    if (Array.isArray(hidex)) {
      hidexArray = hidex.map(item => typeof item === 'string' ? item.trim() : '').filter(item => item !== '');
    } else if (hidex && typeof hidex === 'string' && hidex.trim() !== '') {
      hidexArray = [hidex.trim()];
    }
    
    const validHidex = [];
    const invalidSelections = [];
    
    for (const singleHidex of hidexArray) {
      if (singleHidex === showx.trim()) {
        invalidSelections.push(`"${singleHidex}" (cannot hide self)`);
        continue;
      }
      
      // ✅ CIRCULAR DEPENDENCY CHECK LANG (ito ang dapat)
      const circularQuery = `
        SELECT id FROM piacontrol 
        WHERE (writemade IS NULL OR LOWER(writemade) != 'deleted')
          AND showx = $1
          AND hidex = $2
      `;
      const circularResult = await pool.query(circularQuery, [singleHidex, showx.trim()]);
      
      if (circularResult.rows.length > 0) {
        invalidSelections.push(`"${singleHidex}" (circular dependency: "${singleHidex}" already hides "${showx}")`);
        continue;
      }
      
      validHidex.push(singleHidex);
    }
    
    if (validHidex.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid Hidex promotypes provided',
        invalidSelections: invalidSelections
      });
    }
    
    console.log(`📝 Creating ${validHidex.length} separate records for showx: ${showx}`);
    
    const savedRecords = [];
    const errors = [];
    
    for (const singleHidex of validHidex) {
      try {
        const checkQuery = `
          SELECT id FROM piacontrol 
          WHERE showx = $1 
            AND hidex = $2 
            AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
        `;
        const checkResult = await pool.query(checkQuery, [showx.trim(), singleHidex]);
        
        if (checkResult.rows.length > 0) {
          console.log(`⚠️ Rule already exists: ${showx} -> ${singleHidex}`);
          errors.push(`${showx} -> ${singleHidex} (already exists)`);
          continue;
        }
        
        const insertQuery = `
          INSERT INTO piacontrol 
            (showx, hidex, datemade, writemade, writeremail)
          VALUES ($1, $2, CURRENT_TIMESTAMP, 'Insertion', $3)
          RETURNING id, showx, hidex, datemade
        `;
        
        const insertResult = await pool.query(insertQuery, [
          showx.trim(),
          singleHidex,
          writeremail.trim()
        ]);
        
        savedRecords.push({
          id: insertResult.rows[0].id,
          showx: insertResult.rows[0].showx,
          hidex: insertResult.rows[0].hidex,
          datemade: insertResult.rows[0].datemade
        });
        
        console.log(`✅ Saved record ${savedRecords.length}: ${showx} -> ${singleHidex} (ID: ${insertResult.rows[0].id})`);
        
      } catch (error) {
        console.error('❌ Error saving rule:', error.message);
        errors.push(`${showx} -> ${singleHidex}: ${error.message}`);
      }
    }
    
    if (savedRecords.length === 0 && errors.length > 0) {
      return res.json({
        success: false,
        message: 'No records saved. All combinations already exist or had errors.',
        errors: errors
      });
    }
    
    console.log(`✅ Total saved: ${savedRecords.length} records, Errors: ${errors.length}`);
    
    let message = `Saved ${savedRecords.length} rules to piacontrol!`;
    let warnings = [];
    
    if (invalidSelections.length > 0) {
      warnings.push(`Invalid selections: ${invalidSelections.join(', ')}`);
    }
    
    const response = {
      success: true,
      message: message,
      savedCount: savedRecords.length,
      savedRecords: savedRecords,
      timestamp: new Date().toISOString()
    };
    
    if (warnings.length > 0) {
      response.warnings = warnings;
    }
    
    res.json(response);
    
  } catch (error) {
    console.error('❌ Error saving to piacontrol:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error saving to piacontrol',
      error: error.message
    });
  }
});

// ========== 8. UPDATE EXCLUDED FOR EXISTING PRIORITY - WITH MUTUAL EXCLUSION ==========
router.post('/update-piacontrol-excluded', async (req, res) => {
  try {
    const { showx, hidex, writeremail } = req.body;
    
    console.log('➕ [POSTGRES] Adding Excluded to existing priority:', { 
      showx, 
      hidex: Array.isArray(hidex) ? hidex.length : 1, 
      writeremail 
    });
    
    if (!showx || typeof showx !== 'string' || showx.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Priority (showx) is required'
      });
    }
    
    if (!hidex || (Array.isArray(hidex) && hidex.length === 0) || (!Array.isArray(hidex) && (typeof hidex !== 'string' || hidex.trim() === ''))) {
      return res.status(400).json({
        success: false,
        message: 'At least one Excluded promotype is required'
      });
    }
    
    if (!writeremail || typeof writeremail !== 'string' || writeremail.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Writer email is required'
      });
    }
    
    let hidexArray = [];
    if (Array.isArray(hidex)) {
      hidexArray = hidex.map(item => typeof item === 'string' ? item.trim() : '').filter(item => item !== '');
    } else if (typeof hidex === 'string') {
      hidexArray = [hidex.trim()];
    }
    
    const validHidex = [];
    const invalidSelections = [];
    
    for (const item of hidexArray) {
      const trimmedItem = item;
      if (trimmedItem === '') continue;
      
      if (trimmedItem === showx.trim()) {
        invalidSelections.push(`"${trimmedItem}" (cannot hide self)`);
        continue;
      }
      
      // ✅ CIRCULAR DEPENDENCY CHECK
      const circularQuery = `
        SELECT id FROM piacontrol 
        WHERE (writemade IS NULL OR LOWER(writemade) != 'deleted')
          AND showx = $1
          AND hidex = $2
      `;
      const circularResult = await pool.query(circularQuery, [trimmedItem, showx.trim()]);
      
      if (circularResult.rows.length > 0) {
        invalidSelections.push(`"${trimmedItem}" (circular dependency: "${trimmedItem}" already hides "${showx}")`);
        continue;
      }
      
      validHidex.push(trimmedItem);
    }
    
    if (validHidex.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid promotypes to add.',
        invalidSelections: invalidSelections
      });
    }
    
    const checkQuery = `
      SELECT id, hidex FROM piacontrol 
      WHERE showx = $1 
        AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
    `;
    const checkResult = await pool.query(checkQuery, [showx.trim()]);
    
    if (checkResult.rows.length === 0) {
      const savedRecords = [];
      for (const singleHidex of validHidex) {
        try {
          const insertQuery = `
            INSERT INTO piacontrol 
              (showx, hidex, datemade, writemade, writeremail)
            VALUES ($1, $2, CURRENT_TIMESTAMP, 'Insertion', $3)
            RETURNING id, showx, hidex
          `;
          const insertResult = await pool.query(insertQuery, [
            showx.trim(),
            singleHidex,
            writeremail.trim()
          ]);
          savedRecords.push({
            id: insertResult.rows[0].id,
            showx: insertResult.rows[0].showx,
            hidex: insertResult.rows[0].hidex
          });
          console.log(`✅ Created record: ${showx} -> ${singleHidex} (ID: ${insertResult.rows[0].id})`);
        } catch (error) {
          console.error('❌ Error creating rule:', error.message);
        }
      }
      if (savedRecords.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Failed to create any records'
        });
      }
      return res.json({
        success: true,
        message: `Created ${savedRecords.length} new records for "${showx}"!`,
        savedRecords: savedRecords,
        addedCount: savedRecords.length,
        action: 'created',
        timestamp: new Date().toISOString()
      });
    }
    
    const existingHidex = checkResult.rows.map(row => row.hidex?.trim()).filter(h => h);
    const uniqueNewHidex = validHidex.filter(item => !existingHidex.includes(item));
    
    if (uniqueNewHidex.length === 0) {
      return res.json({
        success: false,
        message: 'All provided promotypes already exist for this priority'
      });
    }
    
    const addedRecords = [];
    for (const singleHidex of uniqueNewHidex) {
      try {
        const insertQuery = `
          INSERT INTO piacontrol 
            (showx, hidex, datemade, writemade, writeremail)
          VALUES ($1, $2, CURRENT_TIMESTAMP, 'Update - Added', $3)
          RETURNING id, showx, hidex
        `;
        const insertResult = await pool.query(insertQuery, [
          showx.trim(),
          singleHidex,
          writeremail.trim()
        ]);
        addedRecords.push({
          id: insertResult.rows[0].id,
          showx: insertResult.rows[0].showx,
          hidex: insertResult.rows[0].hidex
        });
        console.log(`✅ Added new record: ${showx} -> ${singleHidex} (ID: ${insertResult.rows[0].id})`);
      } catch (error) {
        console.error('❌ Error adding rule:', error.message);
      }
    }
    
    if (addedRecords.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Failed to add any new hidex records'
      });
    }
    
    console.log(`✅ Added ${addedRecords.length} new hidex records for priority "${showx}"`);
    
    res.json({
      success: true,
      message: `Successfully added ${addedRecords.length} new excluded items for "${showx}"!`,
      addedRecords: addedRecords,
      previousHidexCount: existingHidex.length,
      newHidexCount: existingHidex.length + addedRecords.length,
      action: 'added',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Error updating excluded for priority:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error updating excluded list',
      error: error.message
    });
  }
});

// ========== 9. GET ALL ACTIVE SHOWX ==========
router.get('/active-showx-checkbox', async (req, res) => {
  try {
    console.log('📊 [POSTGRES] Fetching ALL active showx for checkbox selection...');
    
    const query = `
      SELECT 
        id,
        showx,
        hidex,
        writeremail,
        datemade,
        COALESCE(writemade, 'active') as status,
        CASE 
          WHEN hidex IS NOT NULL AND TRIM(hidex) != '' THEN TRUE
          ELSE FALSE
        END as has_hidex,
        CASE 
          WHEN LENGTH(TRIM(hidex)) > 0 THEN 
            ARRAY_LENGTH(STRING_TO_ARRAY(hidex, ','), 1)
          ELSE 0
        END as hidex_count
      FROM piacontrol 
      WHERE (writemade IS NULL OR LOWER(writemade) != 'deleted')
        AND showx IS NOT NULL
        AND TRIM(showx) != ''
      ORDER BY showx
    `;
    
    const result = await pool.query(query);
    
    console.log(`✅ Found ${result.rows.length} active showx (checkbox mode)`);
    
    const showxList = result.rows.map(row => ({
      id: row.id,
      showx: row.showx || '',
      hidex: row.hidex || '',
      writeremail: row.writeremail || '',
      datemade: row.datemade,
      status: row.status,
      hasHidex: row.has_hidex,
      hidexCount: row.hidex_count || 0,
      isSelected: false,
      fullText: row.showx + (row.hidex ? ` (${row.hidex_count} hidex)` : ' (no hidex)')
    }));
    
    res.json({
      success: true,
      data: showxList,
      total: showxList.length,
      message: `Found ${showxList.length} active showx records (excluding deleted)`
    });
    
  } catch (error) {
    console.error('❌ POSTGRES Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error',
      error: error.message
    });
  }
});

// ========== 10. GET HIDEX BY SHOWX ==========
router.get('/hidex-by-showx', async (req, res) => {
  try {
    const { showx } = req.query;
    
    if (!showx || typeof showx !== 'string' || showx.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Showx is required'
      });
    }
    
    console.log(`📊 [POSTGRES] Fetching hidex for showx`);
    
    const query = `
      SELECT 
        hidex as hidex_item
      FROM piacontrol 
      WHERE showx = $1 
        AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
        AND hidex IS NOT NULL
        AND TRIM(hidex) != ''
      ORDER BY hidex
    `;
    
    const result = await pool.query(query, [showx.trim()]);
    
    console.log(`✅ Found hidex records for showx`);
    
    const hidexList = [];
    result.rows.forEach(row => {
      if (row.hidex_item) {
        const cleanItem = row.hidex_item.trim();
        if (cleanItem && cleanItem !== '') {
          hidexList.push(cleanItem);
        }
      }
    });
    
    res.json({
      success: true,
      hidexList: hidexList,
      total: hidexList.length,
      message: `Found ${hidexList.length} hidex items for "${showx}" (excluding deleted)`
    });
    
  } catch (error) {
    console.error('❌ Error fetching hidex by showx:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error',
      error: error.message
    });
  }
});

// ========== 11. GET ALL RECORDS BY SHOWX (WITH IDS) ==========
router.get('/get-all-records-by-showx', async (req, res) => {
  try {
    const { showx } = req.query;
    
    if (!showx || typeof showx !== 'string' || showx.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Showx is required'
      });
    }
    
    console.log(`📊 [POSTGRES] Getting ALL records for showx`);
    
    const query = `
      SELECT 
        id,
        showx,
        hidex,
        writeremail,
        datemade,
        writemade
      FROM piacontrol 
      WHERE showx = $1 
        AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
      ORDER BY hidex
    `;
    
    const result = await pool.query(query, [showx.trim()]);
    
    console.log(`✅ Found records for showx`);
    
    res.json({
      success: true,
      records: result.rows.map(record => ({
        id: record.id,
        showx: record.showx || '',
        hidex: record.hidex || '',
        writeremail: record.writeremail || '',
        datemade: record.datemade,
        writemade: record.writemade || 'active'
      })),
      total: result.rows.length,
      message: `Found ${result.rows.length} records for showx "${showx}"`
    });
    
  } catch (error) {
    console.error('❌ Error getting all records by showx:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error',
      error: error.message
    });
  }
});

// ========== 12. DELETE SPECIFIC HIDEX RECORD ==========
router.post('/delete-specific-hidex', async (req, res) => {
  try {
    const { id, writeremail } = req.body;
    
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Record ID is required'
      });
    }
    
    console.log(`🔑 [POSTGRES] Deleting specific hidex record`);
    
    const query = `
      UPDATE piacontrol 
      SET writemade = 'Deleted',
          datemade = CURRENT_TIMESTAMP,
          writeremail = $1
      WHERE id = $2
      RETURNING id, showx, hidex
    `;
    
    const result = await pool.query(query, [
      writeremail || 'system',
      id
    ]);
    
    if (result.rows.length === 0) {
      return res.json({
        success: false,
        message: 'Record not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Hidex record deleted successfully',
      deletedRecord: result.rows[0]
    });
    
  } catch (error) {
    console.error('❌ Error deleting specific hidex record:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error deleting record',
      error: error.message
    });
  }
});

// ========== 13. CHECK IF PROMOTYPE IS IN OTHER HIDEX LIST ==========
router.get('/check-if-in-hidex', async (req, res) => {
  try {
    const { promotype } = req.query;
    
    if (!promotype || typeof promotype !== 'string' || promotype.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Promotype is required'
      });
    }
    
    console.log(`📊 [POSTGRES] Checking if promotype is in hidex list of other showx`);
    
    const query = `
      SELECT DISTINCT TRIM(showx) as showx
      FROM piacontrol 
      WHERE (writemade IS NULL OR LOWER(writemade) != 'deleted')
        AND hidex IS NOT NULL
        AND TRIM(hidex) != ''
        AND $1 = ANY(STRING_TO_ARRAY(TRIM(BOTH ' ' FROM hidex), ','))
      ORDER BY showx
    `;
    
    const result = await pool.query(query, [promotype.trim()]);
    
    const excludingShowx = result.rows.map(row => row.showx);
    
    console.log(`✅ Promotype is in hidex list`);
    
    res.json({
      success: true,
      promotype: promotype,
      excludingShowx: excludingShowx,
      message: `Found ${excludingShowx.length} showx that hide "${promotype}"`
    });
    
  } catch (error) {
    console.error('❌ Error checking if promotype is in other hidex:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error checking',
      error: error.message
    });
  }
});

// ========== 14. GET AVAILABLE FOR ADDING EXCLUDED (RIGHTMOST PANEL) (with MUTUAL EXCLUSION) ==========
router.get('/available-for-adding-excluded', async (req, res) => {
  try {
    const { selectedPriority } = req.query;
    
    if (!selectedPriority || typeof selectedPriority !== 'string' || selectedPriority.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Selected Priority is required'
      });
    }
    
    console.log(`📊 [POSTGRES] Getting promotypes for Adding Excluded for Priority`);
    
    const query = `
      WITH all_promos AS (
        SELECT DISTINCT TRIM(promotype) as promotype
        FROM piasetup 
        WHERE promotype IS NOT NULL 
          AND TRIM(promotype) != ''
      ),
      already_related_to_priority AS (
        SELECT DISTINCT TRIM(hidex) as promotype
        FROM piacontrol 
        WHERE showx = $1 
          AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
          AND hidex IS NOT NULL
          AND TRIM(hidex) != ''
        UNION
        SELECT DISTINCT TRIM(controlx) as promotype
        FROM piacontrol 
        WHERE showx = $1 
          AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
          AND controlx IS NOT NULL
          AND TRIM(controlx) != ''
      ),
      priority_in_others_list AS (
        SELECT DISTINCT TRIM(showx) as promotype
        FROM piacontrol 
        WHERE (writemade IS NULL OR LOWER(writemade) != 'deleted')
          AND (
            hidex IS NOT NULL AND TRIM(hidex) != '' AND $1 = ANY(STRING_TO_ARRAY(TRIM(BOTH ' ' FROM hidex), ','))
            OR
            controlx IS NOT NULL AND TRIM(controlx) != '' AND $1 = ANY(STRING_TO_ARRAY(TRIM(BOTH ' ' FROM controlx), ','))
          )
      )
      SELECT a.promotype
      FROM all_promos a
      WHERE a.promotype != $1
        AND NOT EXISTS (SELECT 1 FROM already_related_to_priority r WHERE r.promotype = a.promotype)
        AND NOT EXISTS (SELECT 1 FROM priority_in_others_list o WHERE o.promotype = a.promotype)
      ORDER BY a.promotype
    `;
    
    const result = await pool.query(query, [selectedPriority.trim()]);
    
    console.log(`✅ Found promotypes for Adding Excluded`);
    
    const relatedToPriorityQuery = `
      SELECT DISTINCT TRIM(hidex) as promotype
      FROM piacontrol 
      WHERE showx = $1 
        AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
        AND hidex IS NOT NULL
        AND TRIM(hidex) != ''
      UNION
      SELECT DISTINCT TRIM(controlx) as promotype
      FROM piacontrol 
      WHERE showx = $1 
        AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
        AND controlx IS NOT NULL
        AND TRIM(controlx) != ''
    `;
    const relatedResult = await pool.query(relatedToPriorityQuery, [selectedPriority.trim()]);
    const relatedPromotypes = relatedResult.rows.map(row => row.promotype);
    
    const priorityInOthersQuery = `
      SELECT DISTINCT TRIM(showx) as promotype
      FROM piacontrol 
      WHERE (writemade IS NULL OR LOWER(writemade) != 'deleted')
        AND (
          hidex IS NOT NULL AND TRIM(hidex) != '' AND $1 = ANY(STRING_TO_ARRAY(TRIM(BOTH ' ' FROM hidex), ','))
          OR
          controlx IS NOT NULL AND TRIM(controlx) != '' AND $1 = ANY(STRING_TO_ARRAY(TRIM(BOTH ' ' FROM controlx), ','))
        )
    `;
    const priorityInOthersResult = await pool.query(priorityInOthersQuery, [selectedPriority.trim()]);
    const priorityInOthers = priorityInOthersResult.rows.map(row => row.promotype);
    
    const availablePromotypes = result.rows.map(row => {
      const isRelated = relatedPromotypes.includes(row.promotype);
      const isPriorityInOthers = priorityInOthers.includes(row.promotype);
      
      return {
        value: row.promotype,
        label: row.promotype,
        isRelated: isRelated || isPriorityInOthers,
        warning: isPriorityInOthers ? `⚠️ "${selectedPriority}" is already in the list of this promotype` : 
                isRelated ? `⚠️ Already related to "${selectedPriority}"` : null
      };
    });
    
    res.json({
      success: true,
      availablePromotypes: availablePromotypes,
      totalAvailable: availablePromotypes.length,
      selectedPriority: selectedPriority,
      relatedPromotypes: relatedPromotypes,
      priorityInOthers: priorityInOthers,
      message: `Found ${availablePromotypes.length} promotypes for adding to "${selectedPriority}"`
    });
    
  } catch (error) {
    console.error('❌ Error getting promotypes for adding excluded:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error getting promotypes for adding excluded',
      error: error.message
    });
  }
});

// ========== 15. BATCH DELETE PIACONTROL ==========
router.post('/batch-delete-piacontrol', async (req, res) => {
  try {
    const { ids, writeremail } = req.body;
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'IDs array is required'
      });
    }
    
    console.log(`🗑️ [POSTGRES] Batch deleting records`);
    
    const deletedIds = [];
    
    for (const id of ids) {
      try {
        const query = `
          UPDATE piacontrol 
          SET writemade = 'Deleted',
              datemade = CURRENT_TIMESTAMP,
              writeremail = $1
          WHERE id = $2
            AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
          RETURNING id
        `;
        
        const result = await pool.query(query, [
          writeremail || 'system',
          id
        ]);
        
        if (result.rows.length > 0) {
          deletedIds.push(id);
        }
      } catch (error) {
        console.error('❌ Error deleting record:', error.message);
      }
    }
    
    res.json({
      success: true,
      message: `Deleted ${deletedIds.length} records`,
      deletedCount: deletedIds.length,
      deletedIds: deletedIds
    });
    
  } catch (error) {
    console.error('❌ Error batch deleting:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error batch deleting',
      error: error.message
    });
  }
});

// ========== 16. TEST ENDPOINT ==========
router.get('/test', async (req, res) => {
  try {
    await pool.query('SELECT 1 as test');
    
    const piasetupTest = await pool.query(`
      SELECT COUNT(*) as count FROM piasetup WHERE promotype IS NOT NULL
    `);
    
    const piacontrolTest = await pool.query(`
      SELECT COUNT(*) as count FROM piacontrol WHERE showx IS NOT NULL
    `);
    
    const piacontrolActiveTest = await pool.query(`
      SELECT COUNT(*) as active_count FROM piacontrol 
      WHERE (writemade IS NULL OR LOWER(writemade) != 'deleted')
    `);
    
    res.json({
      success: true,
      message: 'PIA RULES API is working! ✅',
      database: 'PostgreSQL',
      stats: {
        piasetup_records: parseInt(piasetupTest.rows[0].count) || 0,
        piacontrol_all_records: parseInt(piacontrolTest.rows[0].count) || 0,
        piacontrol_active: parseInt(piacontrolActiveTest.rows[0].active_count) || 0
      },
      endpoints: {
        'GET /promotype-groups': 'Get all promotypes grouped by CATEGORY',
        'GET /promotypes-for-left-panel': 'Get promotypes for LEFT PANEL display (grouped by category)',
        'GET /available-for-priority': 'Get ALL promotypes available for NEW Priority (FIXED)',
        'GET /available-for-excluded': 'Get promotypes available for Excluded for selected Priority (with MUTUAL EXCLUSION)',
        'GET /available-for-adding-excluded': 'Get promotypes for Adding Excluded (RIGHTMOST PANEL) (with MUTUAL EXCLUSION)',
        'GET /can-be-showx': 'Check if promotype can be showx (ALWAYS TRUE NOW)',
        'GET /check-chronology': 'Check chronology between two promotypes (for display only)',
        'GET /check-if-in-hidex': 'Check if promotype is in hidex list of other showx',
        'POST /save-piacontrol': 'Save new Priority with Excluded (with CIRCULAR DEPENDENCY check only)',
        'POST /update-piacontrol-excluded': 'Add Excluded to existing Priority (with MUTUAL EXCLUSION)',
        'GET /active-showx-checkbox': 'Get all active showx',
        'GET /hidex-by-showx': 'Get hidex for specific showx',
        'GET /get-all-records-by-showx': 'Get all records for showx (with IDs)',
        'POST /delete-specific-hidex': 'Delete specific hidex record',
        'POST /batch-delete-piacontrol': 'Batch delete records',
        // CONTROL ENDPOINTS:
        'GET /get-controlx-by-showx': 'Get controlx records for a showx',
        'GET /available-for-control': 'Get promotypes available for adding to Control list (with MUTUAL EXCLUSION)',
        'POST /add-control': 'Add Control items to existing Priority (with MUTUAL EXCLUSION)',
        'POST /delete-control-record': 'Delete specific controlx record',
        'POST /batch-delete-control': 'Batch delete controlx records'
      },
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Database connection error',
      error: error.message
    });
  }
});

// ========== CONTROL ENDPOINTS (with MUTUAL EXCLUSION) ==========

// 17. GET CONTROLX RECORDS FOR A SHOWX
router.get('/get-controlx-by-showx', async (req, res) => {
  try {
    const { showx } = req.query;
    
    if (!showx || typeof showx !== 'string' || showx.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Showx is required'
      });
    }
    
    console.log(`📊 [POSTGRES] Getting controlx records for showx`);
    
    const query = `
      SELECT 
        id,
        showx,
        controlx,
        writeremail,
        datemade,
        writemade
      FROM piacontrol 
      WHERE showx = $1 
        AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
        AND controlx IS NOT NULL
        AND TRIM(controlx) != ''
      ORDER BY controlx
    `;
    
    const result = await pool.query(query, [showx.trim()]);
    
    console.log(`✅ Found controlx records for showx`);
    
    const records = result.rows.map(record => ({
      id: record.id,
      showx: record.showx || '',
      controlx: record.controlx || '',
      writeremail: record.writeremail || '',
      datemade: record.datemade,
      writemade: record.writemade || 'active'
    }));
    
    res.json({
      success: true,
      records: records,
      total: records.length,
      message: `Found ${records.length} controlx records for showx "${showx}"`
    });
    
  } catch (error) {
    console.error('❌ Error getting controlx records:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error getting controlx records',
      error: error.message
    });
  }
});

// 18. GET AVAILABLE PROMOTYPES FOR ADDING CONTROL (with MUTUAL EXCLUSION)
router.get('/available-for-control', async (req, res) => {
  try {
    const { selectedPriority } = req.query;
    
    if (!selectedPriority || typeof selectedPriority !== 'string' || selectedPriority.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Selected Priority is required'
      });
    }
    
    console.log(`📊 [POSTGRES] Getting promotypes for Adding Control for Priority`);
    
    const query = `
      WITH all_promos AS (
        SELECT DISTINCT TRIM(promotype) as promotype
        FROM piasetup 
        WHERE promotype IS NOT NULL 
          AND TRIM(promotype) != ''
      ),
      already_related_to_priority AS (
        SELECT DISTINCT TRIM(controlx) as promotype
        FROM piacontrol 
        WHERE showx = $1 
          AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
          AND controlx IS NOT NULL
          AND TRIM(controlx) != ''
        UNION
        SELECT DISTINCT TRIM(hidex) as promotype
        FROM piacontrol 
        WHERE showx = $1 
          AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
          AND hidex IS NOT NULL
          AND TRIM(hidex) != ''
      ),
      priority_in_others_list AS (
        SELECT DISTINCT TRIM(showx) as promotype
        FROM piacontrol 
        WHERE (writemade IS NULL OR LOWER(writemade) != 'deleted')
          AND (
            controlx IS NOT NULL AND TRIM(controlx) != '' AND $1 = ANY(STRING_TO_ARRAY(TRIM(BOTH ' ' FROM controlx), ','))
            OR
            hidex IS NOT NULL AND TRIM(hidex) != '' AND $1 = ANY(STRING_TO_ARRAY(TRIM(BOTH ' ' FROM hidex), ','))
          )
      )
      SELECT a.promotype
      FROM all_promos a
      WHERE a.promotype != $1
        AND NOT EXISTS (SELECT 1 FROM already_related_to_priority r WHERE r.promotype = a.promotype)
        AND NOT EXISTS (SELECT 1 FROM priority_in_others_list o WHERE o.promotype = a.promotype)
      ORDER BY a.promotype
    `;
    
    const result = await pool.query(query, [selectedPriority.trim()]);
    
    console.log(`✅ Found promotypes for Adding Control`);
    
    const relatedToPriorityQuery = `
      SELECT DISTINCT TRIM(controlx) as promotype
      FROM piacontrol 
      WHERE showx = $1 
        AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
        AND controlx IS NOT NULL
        AND TRIM(controlx) != ''
      UNION
      SELECT DISTINCT TRIM(hidex) as promotype
      FROM piacontrol 
      WHERE showx = $1 
        AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
        AND hidex IS NOT NULL
        AND TRIM(hidex) != ''
    `;
    const relatedResult = await pool.query(relatedToPriorityQuery, [selectedPriority.trim()]);
    const relatedPromotypes = relatedResult.rows.map(row => row.promotype);
    
    const priorityInOthersQuery = `
      SELECT DISTINCT TRIM(showx) as promotype
      FROM piacontrol 
      WHERE (writemade IS NULL OR LOWER(writemade) != 'deleted')
        AND (
          controlx IS NOT NULL AND TRIM(controlx) != '' AND $1 = ANY(STRING_TO_ARRAY(TRIM(BOTH ' ' FROM controlx), ','))
          OR
          hidex IS NOT NULL AND TRIM(hidex) != '' AND $1 = ANY(STRING_TO_ARRAY(TRIM(BOTH ' ' FROM hidex), ','))
        )
    `;
    const priorityInOthersResult = await pool.query(priorityInOthersQuery, [selectedPriority.trim()]);
    const priorityInOthers = priorityInOthersResult.rows.map(row => row.promotype);
    
    const availablePromotypes = result.rows.map(row => {
      const isRelated = relatedPromotypes.includes(row.promotype);
      const isPriorityInOthers = priorityInOthers.includes(row.promotype);
      
      return {
        value: row.promotype,
        label: row.promotype,
        alreadyControlled: isRelated || isPriorityInOthers,
        alreadyHidden: false,
        warning: isPriorityInOthers ? `⚠️ "${selectedPriority}" is already in the list of this promotype` : 
                isRelated ? `⚠️ Already related to "${selectedPriority}"` : null
      };
    });
    
    res.json({
      success: true,
      availablePromotypes: availablePromotypes,
      totalAvailable: availablePromotypes.length,
      selectedPriority: selectedPriority,
      relatedPromotypes: relatedPromotypes,
      priorityInOthers: priorityInOthers,
      message: `Found ${availablePromotypes.length} promotypes for adding Control to "${selectedPriority}"`
    });
    
  } catch (error) {
    console.error('❌ Error getting available for control:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error getting available for control',
      error: error.message
    });
  }
});

// 19. ADD CONTROL TO EXISTING PRIORITY - WITH MUTUAL EXCLUSION
router.post('/add-control', async (req, res) => {
  try {
    const { showx, controlx, writeremail } = req.body;
    
    console.log('➕ [POSTGRES] Adding Control to existing priority:', { 
      showx, 
      controlx: Array.isArray(controlx) ? controlx.length : 1, 
      writeremail 
    });
    
    if (!showx || typeof showx !== 'string' || showx.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Priority (showx) is required'
      });
    }
    
    if (!controlx || (Array.isArray(controlx) && controlx.length === 0) || (!Array.isArray(controlx) && typeof controlx !== 'string')) {
      return res.status(400).json({
        success: false,
        message: 'At least one Control promotype is required'
      });
    }
    
    if (!Array.isArray(controlx) && typeof controlx === 'string' && controlx.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'At least one Control promotype is required'
      });
    }
    
    if (!writeremail || typeof writeremail !== 'string' || writeremail.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Writer email is required'
      });
    }
    
    let controlxArray = [];
    if (Array.isArray(controlx)) {
      controlxArray = controlx.map(item => typeof item === 'string' ? item.trim() : '').filter(item => item !== '');
    } else if (typeof controlx === 'string') {
      controlxArray = [controlx.trim()];
    }
    
    const validControlx = [];
    const invalidSelections = [];
    
    for (const item of controlxArray) {
      if (item === showx.trim()) {
        invalidSelections.push(`"${item}" (cannot control self)`);
        continue;
      }
      
      // ✅ CIRCULAR DEPENDENCY CHECK
      const circularQuery = `
        SELECT id FROM piacontrol 
        WHERE (writemade IS NULL OR LOWER(writemade) != 'deleted')
          AND showx = $1
          AND controlx = $2
      `;
      const circularResult = await pool.query(circularQuery, [item, showx.trim()]);
      
      if (circularResult.rows.length > 0) {
        invalidSelections.push(`"${item}" (circular dependency: "${item}" already controls "${showx}")`);
        continue;
      }
      
      validControlx.push(item);
    }
    
    if (validControlx.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid Control promotypes provided.',
        invalidSelections: invalidSelections
      });
    }
    
    const checkQuery = `
      SELECT id, controlx FROM piacontrol 
      WHERE showx = $1 
        AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
        AND controlx IS NOT NULL
        AND TRIM(controlx) != ''
    `;
    const checkResult = await pool.query(checkQuery, [showx.trim()]);
    
    const existingControlx = checkResult.rows.map(row => row.controlx?.trim()).filter(c => c);
    const uniqueNewControlx = validControlx.filter(item => !existingControlx.includes(item));
    
    if (uniqueNewControlx.length === 0) {
      return res.json({
        success: false,
        message: 'All provided promotypes already exist in Control list for this priority'
      });
    }
    
    const addedRecords = [];
    for (const singleControlx of uniqueNewControlx) {
      try {
        const insertQuery = `
          INSERT INTO piacontrol 
            (showx, controlx, datemade, writemade, writeremail)
          VALUES ($1, $2, CURRENT_TIMESTAMP, 'Insertion', $3)
          RETURNING id, showx, controlx
        `;
        const insertResult = await pool.query(insertQuery, [
          showx.trim(),
          singleControlx,
          writeremail.trim()
        ]);
        addedRecords.push({
          id: insertResult.rows[0].id,
          showx: insertResult.rows[0].showx,
          controlx: insertResult.rows[0].controlx
        });
        console.log(`✅ Added control record: ${showx} -> ${singleControlx} (ID: ${insertResult.rows[0].id})`);
      } catch (error) {
        console.error('❌ Error adding control:', error.message);
      }
    }
    
    if (addedRecords.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Failed to add any new control records'
      });
    }
    
    console.log(`✅ Added ${addedRecords.length} new control records for priority "${showx}"`);
    
    res.json({
      success: true,
      message: `Successfully added ${addedRecords.length} new control items for "${showx}"!`,
      addedRecords: addedRecords,
      previousControlCount: existingControlx.length,
      newControlCount: existingControlx.length + addedRecords.length,
      action: 'added',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Error adding control for priority:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error adding control items',
      error: error.message
    });
  }
});

// 20. DELETE SPECIFIC CONTROL RECORD
router.post('/delete-control-record', async (req, res) => {
  try {
    const { id, writeremail } = req.body;
    
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Record ID is required'
      });
    }
    
    console.log('🗑️ [POSTGRES] Deleting specific control record');
    
    const query = `
      UPDATE piacontrol 
      SET writemade = 'Deleted',
          datemade = CURRENT_TIMESTAMP,
          writeremail = $1
      WHERE id = $2
      RETURNING id, showx, controlx
    `;
    
    const result = await pool.query(query, [
      writeremail || 'system',
      id
    ]);
    
    if (result.rows.length === 0) {
      return res.json({
        success: false,
        message: 'Record not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Control record deleted successfully',
      deletedRecord: result.rows[0]
    });
    
  } catch (error) {
    console.error('❌ Error deleting specific control record:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error deleting control record',
      error: error.message
    });
  }
});

// 21. BATCH DELETE CONTROL RECORDS (optional)
router.post('/batch-delete-control', async (req, res) => {
  try {
    const { ids, writeremail } = req.body;
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'IDs array is required'
      });
    }
    
    console.log(`🗑️ [POSTGRES] Batch deleting control records`);
    
    const deletedIds = [];
    
    for (const id of ids) {
      try {
        const query = `
          UPDATE piacontrol 
          SET writemade = 'Deleted',
              datemade = CURRENT_TIMESTAMP,
              writeremail = $1
          WHERE id = $2
            AND (writemade IS NULL OR LOWER(writemade) != 'deleted')
            AND controlx IS NOT NULL
          RETURNING id
        `;
        
        const result = await pool.query(query, [
          writeremail || 'system',
          id
        ]);
        
        if (result.rows.length > 0) {
          deletedIds.push(id);
        }
      } catch (error) {
        console.error('❌ Error deleting control record:', error.message);
      }
    }
    
    res.json({
      success: true,
      message: `Deleted ${deletedIds.length} control records`,
      deletedCount: deletedIds.length,
      deletedIds: deletedIds
    });
    
  } catch (error) {
    console.error('❌ Error batch deleting control records:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error batch deleting control records',
      error: error.message
    });
  }
});

// ========== 🆕 LEFT PANEL PRIORITY ENDPOINT (for RulesConfiguration) ==========
router.get('/left-panel-priority', async (req, res) => {
  try {
    console.log('📊 [LEFT-PANEL] Fetching all priorities with hidex counts...');

    const query = `
      WITH hidex_counts AS (
        SELECT 
          showx,
          COUNT(*) as hidex_count
        FROM piacontrol
        WHERE (writemade IS NULL OR LOWER(writemade) != 'deleted')
          AND hidex IS NOT NULL
          AND TRIM(hidex) != ''
        GROUP BY showx
      ),
      all_showx AS (
        SELECT DISTINCT
          TRIM(showx) as showx,
          CASE 
            WHEN POSITION('_' IN TRIM(showx)) > 0 THEN 
              UPPER(SPLIT_PART(TRIM(showx), '_', 1))
            ELSE UPPER(SUBSTRING(TRIM(showx) FROM 1 FOR 2))
          END as category
        FROM piacontrol
        WHERE (writemade IS NULL OR LOWER(writemade) != 'deleted')
          AND showx IS NOT NULL
          AND TRIM(showx) != ''
      )
      SELECT 
        a.showx,
        a.category,
        COALESCE(h.hidex_count, 0) as hidex_count,
        CASE WHEN h.hidex_count > 0 THEN true ELSE false END as has_hidex
      FROM all_showx a
      LEFT JOIN hidex_counts h ON a.showx = h.showx
      ORDER BY a.showx
    `;

    const result = await pool.query(query);
    
    console.log(`✅ Found ${result.rows.length} priorities`);

    res.json({
      success: true,
      data: result.rows.map(row => ({
        showx: row.showx,
        category: row.category || 'OTHER',
        hidexCount: parseInt(row.hidex_count),
        hasHidex: row.has_hidex
      })),
      total: result.rows.length,
      message: `Found ${result.rows.length} active priorities`
    });
    
  } catch (error) {
    console.error('❌ Error fetching left panel priority:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database error fetching priorities',
      error: error.message
    });
  }
});

export default router;