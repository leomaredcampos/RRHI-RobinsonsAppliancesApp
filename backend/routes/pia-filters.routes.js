// backend/routes/pia-filters.routes.js - COMPLETE MULTIPLE FILTERS SUPPORT
import express from 'express';
import { Pool } from 'pg';

const router = express.Router();

// CREATE POSTGRES POOL
import db from "../utils/database.js";
const pool = db;

// ============================================
// 1. GET PROMO TYPES (filtered by user's deptx) - NO "ALL" OPTION
// ============================================
router.get('/promo-types', async (req, res) => {
  console.log("🔍 GET /promo-types called");
  try {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({ 
        success: false, 
        message: "Email is required" 
      });
    }

    console.log("📧 User email:", email);

    // 1. Get user's deptx from accesstbl
    const userQuery = `SELECT deptx FROM accesstbl WHERE "EmailAddress" = $1 LIMIT 1`;
    console.log("📊 User query:", userQuery);
    
    const userResult = await pool.query(userQuery, [email]);
    console.log("👤 User result:", userResult.rows);
    
    if (userResult.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found in accesstbl" 
      });
    }
    
    const userDeptx = userResult.rows[0].deptx;
    console.log("🏢 User deptx:", userDeptx);
    
    // 2. Get unique promotype from piapromo where deptx matches
    const promoQuery = `SELECT DISTINCT promotype FROM piapromo WHERE deptx = $1 ORDER BY promotype`;
    console.log("📊 Promo query:", promoQuery);
    
    const promoResult = await pool.query(promoQuery, [userDeptx]);
    console.log("🎯 Promo result rows:", promoResult.rows.length);
    
    // Format for combo box - WALANG "All" option
    const options = promoResult.rows.map(row => ({
      value: row.promotype,
      label: row.promotype
    }));
    
    console.log("✅ Promo types fetched:", options.length);
    
    res.json({
      success: true,
      deptx: userDeptx,
      options: options,
      count: options.length
    });
    
  } catch (error) {
    console.error("❌ Error fetching promo types:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error fetching promo types",
      error: error.message,
      stack: error.stack 
    });
  }
});

// ============================================
// 2. GET ALL BU (Business Units) - GROUPED - NO "ALL" OPTION
// ============================================
router.get('/bus', async (req, res) => {
  console.log("🔍 GET /bus called");
  try {
    // Get unique BU values from accesstbl
    const buQuery = `SELECT DISTINCT bu FROM accesstbl WHERE bu IS NOT NULL AND bu != '' ORDER BY bu`;
    console.log("📊 BU query:", buQuery);
    
    const buResult = await pool.query(buQuery);
    console.log("🏢 BU result rows:", buResult.rows.length);
    
    // Format for combo box - WALANG "All" option
    const options = buResult.rows.map(row => ({
      value: row.bu,
      label: row.bu
    }));
    
    console.log("✅ BUs fetched:", options.length);
    
    res.json({
      success: true,
      options: options,
      count: options.length
    });
    
  } catch (error) {
    console.error("❌ Error fetching BUs:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error fetching BUs",
      error: error.message,
      stack: error.stack 
    });
  }
});

// ============================================
// 3. GET REGIONS (support MULTIPLE BUs) - NO "ALL" OPTION
// ============================================
router.get('/regions', async (req, res) => {
  console.log("🔍 GET /regions called");
  try {
    const { bu, bus } = req.query; // Support both single 'bu' and multiple 'bus'
    
    let regionQuery;
    let queryParams = [];
    
    // SUPPORT FOR MULTIPLE BUs (comma-separated)
    if (bus && typeof bus === 'string' && bus !== "" && bus !== "All") {
      const buArray = bus.split(',').map(b => typeof b === 'string' ? b.trim() : '').filter(b => b.length > 0);
      
      // Validate BU values (alphanumeric and spaces only)
      const isValidBU = buArray.every(b => /^[a-zA-Z0-9\s]+$/.test(b));
      if (!isValidBU) {
        return res.status(400).json({
          success: false,
          message: "Invalid BU format"
        });
      }
      
      // Limit array size to prevent abuse
      if (buArray.length > 50) {
        return res.status(400).json({
          success: false,
          message: "Too many BU values (max 50)"
        });
      }
      
      // Build placeholders safely
      const placeholders = [];
      for (let i = 0; i < buArray.length; i++) {
        placeholders.push(`$${i + 1}`);
      }
      const buPlaceholders = placeholders.join(',');
      
      regionQuery = `
        SELECT DISTINCT regionx 
        FROM accesstbl 
        WHERE bu IN (${buPlaceholders}) 
          AND regionx IS NOT NULL 
          AND regionx != '' 
        ORDER BY regionx
      `;
      queryParams = buArray;
      console.log("📊 Regions query (multiple BUs):", regionQuery, "BUs:", buArray);
    }
    // SUPPORT FOR SINGLE BU (for backward compatibility)
    else if (bu && bu !== "" && bu !== "All") {
      regionQuery = `SELECT DISTINCT regionx FROM accesstbl WHERE bu = $1 AND regionx IS NOT NULL AND regionx != '' ORDER BY regionx`;
      queryParams.push(bu);
      console.log("📊 Regions query (single BU):", regionQuery, "BU:", bu);
    }
    // NO BU FILTER - GET ALL REGIONS
    else {
      regionQuery = `SELECT DISTINCT regionx FROM accesstbl WHERE regionx IS NOT NULL AND regionx != '' ORDER BY regionx`;
      console.log("📊 Regions query (all):", regionQuery);
    }
    
    const regionResult = await pool.query(regionQuery, queryParams);
    console.log("🌍 Regions result rows:", regionResult.rows.length);
    
    // Format for combo box - WALANG "All" option
    const options = regionResult.rows.map(row => ({
      value: row.regionx,
      label: row.regionx
    }));
    
    console.log("✅ Regions fetched:", options.length);
    
    res.json({
      success: true,
      options: options,
      count: options.length
    });
    
  } catch (error) {
    console.error("❌ Error fetching regions:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error fetching regions",
      error: error.message,
      stack: error.stack 
    });
  }
});

// ============================================
// 4. GET STORE CODES - FIXED VERSION (with TRIM)
// ============================================
router.get('/store-codes', async (req, res) => {
  console.log("🔍 GET /store-codes called");
  try {
    // SIMPLIFIED: bus at regions lang ang gagamitin
    const { bus, regions } = req.query;
    
    console.log("📋 Parameters - BUs:", bus, "Regions:", regions);
    
    let storeQuery;
    let queryParams = [];
    
    // Build WHERE clause
    let whereClauses = ['"StoreCode" IS NOT NULL', '"StoreCode" != \'\''];
    let paramIndex = 1;
    
    // HANDLE MULTIPLE BUs
    if (bus && typeof bus === 'string' && bus !== "" && bus !== "All") {
      const buArray = bus.split(',').map(b => typeof b === 'string' ? b.trim() : '').filter(b => b.length > 0);
      
      // Validate BU values (alphanumeric and spaces only)
      const isValidBU = buArray.every(b => /^[a-zA-Z0-9\s]+$/.test(b));
      if (!isValidBU) {
        return res.status(400).json({
          success: false,
          message: "Invalid BU format"
        });
      }
      
      // Limit array size to prevent abuse
      if (buArray.length > 50) {
        return res.status(400).json({
          success: false,
          message: "Too many BU values (max 50)"
        });
      }
      
      // Build placeholders safely
      const placeholders = [];
      for (let i = 0; i < buArray.length; i++) {
        placeholders.push(`$${paramIndex + i}`);
      }
      const buPlaceholders = placeholders.join(',');
      
      whereClauses.push(`bu IN (${buPlaceholders})`);
      queryParams.push(...buArray);
      paramIndex += buArray.length;
      console.log('✅ Filtering by %d BU(s):', buArray.length, buArray);
    }
    
    // HANDLE MULTIPLE REGIONS - MAY TRIM PARA SURE!
    if (regions && typeof regions === 'string' && regions !== "" && regions !== "All") {
      const regionArray = regions.split(',').map(r => typeof r === 'string' ? r.trim() : '').filter(r => r.length > 0);
      
      // Validate region values (alphanumeric, spaces, and hyphens only)
      const isValidRegion = regionArray.every(r => /^[a-zA-Z0-9\s\-]+$/.test(r));
      if (!isValidRegion) {
        return res.status(400).json({
          success: false,
          message: "Invalid region format"
        });
      }
      
      // Limit array size to prevent abuse
      if (regionArray.length > 50) {
        return res.status(400).json({
          success: false,
          message: "Too many region values (max 50)"
        });
      }
      
      // Build placeholders safely
      const placeholders = [];
      for (let i = 0; i < regionArray.length; i++) {
        placeholders.push(`$${paramIndex + i}`);
      }
      const regionPlaceholders = placeholders.join(',');
      
      // GUMAMIT NG TRIM PARA TANGGALIN ANG EXTRA SPACES
      whereClauses.push(`TRIM(regionx) IN (${regionPlaceholders})`);
      queryParams.push(...regionArray);
      paramIndex += regionArray.length;
      console.log('✅ Filtering by %d region(s):', regionArray.length, regionArray);
    }
    
    // Build final query
    const whereClause = whereClauses.join(' AND ');
    storeQuery = `
      SELECT DISTINCT 
        "StoreCode",
        "StoreDescription",
        bu,
        regionx
      FROM accesstbl 
      WHERE ${whereClause}
      ORDER BY "StoreCode"
    `;
    
    console.log("📊 Store codes query:", storeQuery);
    console.log("🔢 Query params:", queryParams);
    
    const storeResult = await pool.query(storeQuery, queryParams);
    console.log("🏪 Store codes result rows: %d", storeResult.rows.length);
    
    // Format for combo box
    const options = storeResult.rows.map(row => {
      let label = row.StoreCode;
      
      if (row.StoreDescription && row.StoreDescription.trim() !== "") {
        label += ` (${row.StoreDescription})`;
      }
      
      return {
        value: row.StoreCode,
        label: label,
        storecode: row.StoreCode,
        storedescription: row.StoreDescription || "",
        bu: row.bu,
        region: row.regionx
      };
    });
    
    console.log("✅ Store codes fetched: %d", options.length);
    
    res.json({
      success: true,
      options: options,
      count: options.length
    });
    
  } catch (error) {
    console.error("❌ Error fetching store codes:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error fetching store codes",
      error: error.message,
      stack: error.stack,
      query: storeQuery || "No query generated"
    });
  }
});

// ============================================
// 5. GET USER INFO (for debugging)
// ============================================
router.get('/user-info', async (req, res) => {
  console.log("🔍 GET /user-info called");
  try {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({ 
        success: false, 
        message: "Email is required" 
      });
    }
    
    const userQuery = `
      SELECT 
        "EmailAddress",
        deptx,
        bu,
        regionx,
        "StoreCode",
        "StoreDescription",
        username
      FROM accesstbl 
      WHERE "EmailAddress" = $1
      LIMIT 1
    `;
    
    console.log("📊 User info query:", userQuery);
    
    const userResult = await pool.query(userQuery, [email]);
    
    if (userResult.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found" 
      });
    }
    
    console.log("✅ User info fetched");
    
    res.json({
      success: true,
      user: userResult.rows[0]
    });
    
  } catch (error) {
    console.error("❌ Error fetching user info:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error fetching user info",
      error: error.message 
    });
  }
});

export default router;