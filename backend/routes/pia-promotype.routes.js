// routes/pia-promotype.routes.js
import express from "express";
import db from "../utils/database.js";

const router = express.Router();

// ==========================
// 1. GET PROMOTYPE OPTIONS FOR USER FROM PIASETUP
// ==========================
router.get("/promotype-options", async (req, res) => {
  const { email } = req.query;
  
  console.log(`📥 GET /api/pia-promotype/promotype-options?email=${email || ''}`);
  
  try {
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required to fetch promotype options"
      });
    }
    
    // Query from PIASETUP table
    const sql = `
      SELECT DISTINCT 
        promotype
      FROM piasetup 
      WHERE useremail = $1 
        AND promotype IS NOT NULL 
        AND promotype != ''
        AND (writemade != 'deleted' OR writemade IS NULL)
      ORDER BY promotype ASC
    `;
    
    const result = await db.query(sql, [email]);
    
    console.log(`✅ GET /api/pia-promotype/promotype-options - ${result.rows.length} promotypes found for ${email}`);
    
    // Convert to array of objects
    const options = result.rows.map(row => ({
      value: row.promotype,
      label: row.promotype
    }));
    
    res.json({
      success: true,
      options: options,
      count: options.length,
      userEmail: email
    });
    
  } catch (err) {
    console.error("PROMOTYPE OPTIONS ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch promotype options",
      error: err.message
    });
  }
});

// ==========================
// 2. GET SHEETS WITH PROMOTYPE CONFIG FROM PIASETUP
// ==========================
router.get("/sheets-with-config", async (req, res) => {
  const { email, promotype } = req.query;
  
  console.log(`📥 GET /api/pia-promotype/sheets-with-config?email=${email || ''}&promotype=${promotype || ''}`);
  
  try {
    if (!email || !promotype) {
      return res.status(400).json({
        success: false,
        message: "Email and Promo Type are required"
      });
    }
    
    // Query from PIASETUP table
    const sql = `
      SELECT DISTINCT 
        sheetname
      FROM piasetup 
      WHERE useremail = $1 
        AND promotype = $2
        AND sheetname IS NOT NULL 
        AND sheetname != ''
        AND (writemade != 'deleted' OR writemade IS NULL)
      ORDER BY sheetname ASC
    `;
    
    const result = await db.query(sql, [email, promotype]);
    
    console.log(`✅ GET /api/pia-promotype/sheets-with-config - ${result.rows.length} sheets found`);
    
    const sheets = result.rows.map(row => ({
      value: row.sheetname,
      label: row.sheetname
    }));
    
    res.json({
      success: true,
      sheets: sheets,
      count: sheets.length,
      email: email,
      promotype: promotype
    });
    
  } catch (err) {
    console.error("SHEETS WITH CONFIG ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch sheets with config",
      error: err.message
    });
  }
});

// ==========================
// 3. TEST CONNECTION
// ==========================
router.get("/test", async (req, res) => {
  console.log(`📥 GET /api/pia-promotype/test`);
  try {
    const result = await db.query('SELECT NOW() as current_time, version() as pg_version');
    res.json({
      success: true,
      message: "PIA Promotype routes are working!",
      timestamp: result.rows[0].current_time,
      version: result.rows[0].pg_version
    });
  } catch (err) {
    console.error("PIA Promotype routes test failed:", err);
    res.status(500).json({
      success: false,
      message: "PIA Promotype routes test failed",
      error: err.message
    });
  }
});

export default router;