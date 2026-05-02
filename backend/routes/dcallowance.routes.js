// routes/dcallowance.routes.js
import express from "express";
import db from "../utils/database.js";

const router = express.Router();

// ==========================
// GET ALL DC ALLOWANCES
// ==========================
router.get("/", async (req, res) => {
  console.log("📥 GET /api/dcallowance - Fetching all allowances");
  
  try {
    const sql = `
      SELECT 
        countx,
        descx,
        cdmx,
        slotx,
        ctrlx,
        minduration,
        datemade,
        emailx
      FROM dcallowance
      ORDER BY id DESC
    `;
    
    const result = await db.query(sql);
    
    console.log(`✅ Found ${result.rows.length} allowances`);
    
    res.json({
      success: true,
      allowances: result.rows
    });
    
  } catch (err) {
    console.error("GET ALLOWANCES ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch allowances",
      error: err.message
    });
  }
});

// ==========================
// ADD NEW DC ALLOWANCE
// ==========================
router.post("/", async (req, res) => {
  console.log("📥 POST /api/dcallowance - Adding new allowance");
  
  try {
    const {
      countx,
      descx,
      cdmx,
      slotx,
      ctrlx,
      minduration,
      emailx
    } = req.body;
    
    // Validation
    if (countx === undefined || countx === null || descx === undefined || descx === null || 
        cdmx === undefined || cdmx === null || slotx === undefined || slotx === null ||
        minduration === undefined || minduration === null) {
      return res.status(400).json({
        success: false,
        message: "All fields are required (countx, descx, cdmx, slotx, minduration)"
      });
    }

    if (!emailx || typeof emailx !== 'string') {
      return res.status(400).json({
        success: false,
        message: "Valid email is required"
      });
    }
    
    // Insert new allowance
    const insertSql = `
      INSERT INTO dcallowance (
        countx,
        descx,
        cdmx,
        slotx,
        ctrlx,
        minduration,
        datemade,
        emailx
      )
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), $7)
      RETURNING *
    `;
    
    const result = await db.query(insertSql, [
      countx,
      descx,
      cdmx,
      slotx,
      ctrlx,
      minduration,
      emailx
    ]);
    
    console.log(`✅ Allowance added successfully`);
    
    res.json({
      success: true,
      message: "Allowance added successfully",
      allowance: result.rows[0]
    });
    
  } catch (err) {
    console.error("ADD ALLOWANCE ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to add allowance",
      error: err.message
    });
  }
});

// ==========================
// TEST ENDPOINT
// ==========================
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "✅ DC ALLOWANCE API is working!",
    timestamp: new Date().toISOString(),
    endpoints: [
      "GET /api/dcallowance - Get all allowances",
      "POST /api/dcallowance - Add new allowance",
      "GET /api/dcallowance/test - Test endpoint"
    ]
  });
});

export default router;
