// routes/pia.routes.js
import express from "express";
import db from "../utils/database.js";

const router = express.Router();

// ==========================
// 1. GET ALL PIANUMBERING DATA
// ==========================
router.get("/all", async (req, res) => {
  console.log(`📥 GET /api/pia/all`);
  try {
    const sql = `
      SELECT 
        id,
        nox,
        columnname,
        calcx,
        mopx,
        unittime,
        writeremail,
        writemade,
        datemade
      FROM pianumbering 
      WHERE (writemade != 'deleted' OR writemade IS NULL)
      ORDER BY nox ASC
    `;
    
    const result = await db.query(sql);
    
    console.log(`✅ GET /api/pia/all - ${result.rows.length} records`);
    
    res.json({
      success: true,
      options: result.rows || []
    });
    
  } catch (err) {
    console.error("PIANUMBERING ALL DATA ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch all pianumbering data"
    });
  }
});

// ==========================
// 2. GET NOX OPTIONS FROM PIANUMBERING
// ==========================
router.get("/nox-options", async (req, res) => {
  let search = req.query.search;
  if (search && typeof search !== 'string') {
    return res.status(400).json({ success: false, message: 'Invalid search parameter' });
  }
  search = (typeof search === 'string') ? search.trim() : '';
  console.log('📥 GET /api/pia/nox-options');
  
  try {
    let sql = `
      SELECT DISTINCT 
        id,
        nox,
        columnname,
        calcx,
        mopx,
        unittime
      FROM pianumbering 
      WHERE nox IS NOT NULL 
      AND columnname IS NOT NULL
      AND columnname != ''
      AND (writemade != 'deleted' OR writemade IS NULL)
    `;
    
    const values = [];
    
    if (search) {
      sql += ` AND (CAST(nox AS TEXT) ILIKE $1 OR columnname ILIKE $1)`;
      values.push(`%${search}%`);
    }
    
    sql += ` ORDER BY nox ASC`;
    
    const result = await db.query(sql, values);
    
    console.log(`✅ GET /api/pia/nox-options - ${result.rows.length} options`);
    
    res.json({
      success: true,
      options: result.rows || []
    });
    
  } catch (err) {
    console.error("PIANUMBERING NOX-OPTIONS ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch nox options from pianumbering"
    });
  }
});

// ==========================
// 3. GET COLUMNNAME OPTIONS FROM PIANUMBERING
// ==========================
router.get("/columnname-options", async (req, res) => {
  let search = req.query.search;
  if (search && typeof search !== 'string') {
    return res.status(400).json({ success: false, message: 'Invalid search parameter' });
  }
  search = (typeof search === 'string') ? search.trim() : '';
  console.log('📥 GET /api/pia/columnname-options');
  
  try {
    let sql = `
      SELECT DISTINCT 
        id,
        columnname,
        nox,
        calcx,
        mopx,
        unittime
      FROM pianumbering 
      WHERE columnname IS NOT NULL 
      AND columnname != ''
      AND nox IS NOT NULL
      AND (writemade != 'deleted' OR writemade IS NULL)
    `;
    
    const values = [];
    
    if (search) {
      sql += ` AND (columnname ILIKE $1 OR CAST(nox AS TEXT) ILIKE $1)`;
      values.push(`%${search}%`);
    }
    
    sql += ` ORDER BY columnname ASC`;
    
    const result = await db.query(sql, values);
    
    console.log(`✅ GET /api/pia/columnname-options - ${result.rows.length} options`);
    
    res.json({
      success: true,
      options: result.rows || []
    });
    
  } catch (err) {
    console.error("PIANUMBERING COLUMNNAME-OPTIONS ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch columnname options from pianumbering"
    });
  }
});

// ==========================
// 4. CHECK IF NOX EXISTS HELPER FUNCTION
// ==========================
const checkNoxExists = async (nox, excludeId = null) => {
  let query = `
    SELECT id FROM pianumbering 
    WHERE nox = $1 
    AND (writemade != 'deleted' OR writemade IS NULL)
  `;
  const values = [nox];
  
  if (excludeId) {
    query += ` AND id != $2`;
    values.push(excludeId);
  }
  
  const result = await db.query(query, values);
  return result.rowCount > 0;
};

// ==========================
// 5. SAVE TO PIANUMBERING TABLE (with NOX duplicate check)
// ==========================
router.post("/save", async (req, res) => {
  console.log(`📥 POST /api/pia/save`, req.body);
  
  try {
    const { nox, columnname, calcx, mopx, unittime, writeremail, writemade } = req.body;
    
    if (!nox || !columnname) {
      console.log(`❌ Missing required fields: nox=${!!nox}, columnname=${!!columnname}`);
      return res.status(400).json({
        success: false,
        message: "No. and Column Name are required"
      });
    }
    
    const writerEmailFromHeader = req.headers['x-writer-email'] || req.headers['X-Writer-Email'];
    const finalWriterEmail = writerEmailFromHeader || writeremail || "unknown@robinsonsappliances.com.ph";
    
    console.log(`📧 Writer email: ${finalWriterEmail}`);
    
    // 🔍 CHECK MUNA KUNG EXISTING ANG NOX (FOR INSERT)
    // Kung walang id sa request, ibig sabihin INSERT to
    if (!req.body.id) {
      const noxExists = await checkNoxExists(nox);
      if (noxExists) {
        console.log(`❌ NOX ${nox} already exists - cannot insert duplicate`);
        return res.status(409).json({
          success: false,
          message: `NOX '${nox}' already exists. Cannot insert duplicate.`,
          field: 'nox'
        });
      }
    }
    
    // Check if record already exists (by id or by nox+columnname combination)
    const checkSQL = `
      SELECT id FROM pianumbering 
      WHERE nox = $1 
      AND columnname = $2
      AND (writemade != 'deleted' OR writemade IS NULL)
    `;
    
    const checkResult = await db.query(checkSQL, [nox, columnname]);
    
    if (checkResult.rows.length > 0) {
      // Update existing record
      console.log(`🔄 Updating existing record for nox=${nox}, columnname=${columnname}`);
      
      const updateSQL = `
        UPDATE pianumbering SET
          calcx = $1,
          mopx = $2,
          unittime = $3,
          writeremail = $4,
          writemade = 'Updated',
          datemade = CURRENT_TIMESTAMP
        WHERE nox = $5 
        AND columnname = $6
        AND (writemade != 'deleted' OR writemade IS NULL)
      `;
      
      await db.query(updateSQL, [
        calcx || "No", 
        mopx || "0", 
        unittime || "", 
        finalWriterEmail, 
        nox, 
        columnname
      ]);
      
      console.log(`✅ Updated successfully`);
      
      res.json({
        success: true,
        message: "✅ Configuration updated in pianumbering!",
        action: "updated"
      });
      
    } else {
      // Insert new record
      console.log(`➕ Inserting new record for nox=${nox}, columnname=${columnname}`);
      
      const insertSQL = `
        INSERT INTO pianumbering 
        (nox, columnname, calcx, mopx, unittime, writeremail, writemade, datemade)
        VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
        RETURNING id
      `;
      
      const result = await db.query(insertSQL, [
        nox, 
        columnname, 
        calcx || "No", 
        mopx || "0", 
        unittime || "", 
        finalWriterEmail,
        writemade || "Inserted"
      ]);
      
      console.log(`✅ Inserted successfully, ID: ${result.rows[0]?.id}`);
      
      res.json({
        success: true,
        message: "✅ Configuration saved to pianumbering!",
        action: "inserted",
        id: result.rows[0]?.id
      });
    }
    
  } catch (err) {
    console.error("PIANUMBERING SAVE ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to save to pianumbering"
    });
  }
});

// ==========================
// 6. TEST CONNECTION (BEFORE DYNAMIC ROUTE)
// ==========================
router.get("/test", async (req, res) => {
  console.log(`📥 GET /api/pia/test`);
  try {
    const result = await db.query('SELECT NOW() as current_time, version() as pg_version');
    res.json({
      success: true,
      message: "PIA routes are working!",
      timestamp: result.rows[0].current_time,
      version: result.rows[0].pg_version
    });
  } catch (err) {
    console.error("PIA routes test failed:", err);
    res.status(500).json({
      success: false,
      message: "PIA routes test failed"
    });
  }
});

// ==========================
// 7. SOFT DELETE SINGLE RECORD (SPECIFIC ENDPOINT)
// ==========================
router.delete("/delete/:id", async (req, res) => {
  const { id } = req.params;
  console.log('📥 DELETE /api/pia/delete - SOFT DELETE');
  
  try {
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "ID is required"
      });
    }
    
    const writerEmailFromHeader = req.headers['x-writer-email'] || req.headers['X-Writer-Email'];
    const finalWriterEmail = writerEmailFromHeader || "unknown@robinsonsappliances.com.ph";
    
    // Soft delete: update writemade to 'deleted'
    const softDeleteSQL = `
      UPDATE pianumbering SET
        writeremail = $1,
        writemade = 'deleted',
        datemade = CURRENT_TIMESTAMP
      WHERE id = $2
      AND (writemade != 'deleted' OR writemade IS NULL)
      RETURNING id, nox, columnname
    `;
    
    const result = await db.query(softDeleteSQL, [finalWriterEmail, id]);
    
    if (result.rows.length > 0) {
      console.log('✅ DELETE /api/pia/delete - Soft deleted');
      res.json({
        success: true,
        message: "Configuration soft deleted successfully",
        data: result.rows[0]
      });
    } else {
      console.log('❌ DELETE /api/pia/delete - Not found or already deleted');
      res.status(404).json({
        success: false,
        message: "Configuration not found or already deleted"
      });
    }
    
  } catch (err) {
    console.error("PIANUMBERING SOFT DELETE ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to delete configuration"
    });
  }
});

// ==========================
// 8. GET SPECIFIC RECORD BY ID (DYNAMIC - MUST BE LAST)
// ==========================
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  
  // Skip favicon.ico and other static files
  if (id === 'favicon.ico' || id.includes('.')) {
    return res.status(404).json({ success: false, message: "Not found" });
  }
  
  console.log('📥 GET /api/pia/:id');
  
  try {
    if (!id) {
      return res.status(404).json({
        success: false,
        message: "ID is required"
      });
    }
    
    const sql = `
      SELECT 
        id,
        nox,
        columnname,
        calcx,
        mopx,
        unittime,
        writeremail,
        writemade,
        datemade
      FROM pianumbering 
      WHERE id = $1
      AND (writemade != 'deleted' OR writemade IS NULL)
    `;
    
    const result = await db.query(sql, [id]);
    
    if (result.rows.length > 0) {
      console.log('✅ GET /api/pia/:id - Found');
      res.json({
        success: true,
        data: result.rows[0]
      });
    } else {
      console.log('❌ GET /api/pia/:id - Not found');
      res.status(404).json({
        success: false,
        message: "Configuration not found"
      });
    }
    
  } catch (err) {
    console.error("PIANUMBERING GET BY ID ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch configuration"
    });
  }
});

export default router;