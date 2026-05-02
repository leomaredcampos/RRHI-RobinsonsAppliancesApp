// backend/routes/store.routes.js
import express from "express";
import pool from "../utils/database.js";

const router = express.Router();

// ==========================
// GET REGIONS (UNFILTERED)
// ==========================
router.get("/api/regions", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT DISTINCT regionx 
       FROM areatbl
       WHERE regionx IS NOT NULL 
         AND TRIM(regionx) <> ''
         AND COALESCE(LOWER(TRIM(writemade)), '') <> 'deleted'
       ORDER BY regionx ASC`
    );
    
    const regions = result.rows.map(row => row.regionx).filter(Boolean);
    res.json({ success: true, regions });
  } catch (err) {
    console.error("Failed to fetch regions:", err);
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

// ==========================
// GET BUSINESS UNITS (UNFILTERED)
// ==========================
router.get("/api/bus", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT DISTINCT bu 
       FROM areatbl
       WHERE bu IS NOT NULL 
         AND TRIM(bu) <> ''
         AND COALESCE(LOWER(TRIM(writemade)), '') <> 'deleted'
       ORDER BY bu ASC`
    );
    
    const bus = result.rows.map(row => row.bu).filter(Boolean);
    res.json({ success: true, bus });
  } catch (err) {
    console.error("Failed to fetch BUs:", err);
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

// ==========================
// FILTERED REGIONS (by BU)
// ==========================
router.get("/api/:dept/filtered-regions", async (req, res) => {
  try {
    const { dept } = req.params;
    const { bus, email, isAdmin } = req.query;
    
    let query = `
      SELECT DISTINCT a.regionx 
      FROM areatbl a
      WHERE a.regionx IS NOT NULL 
        AND TRIM(a.regionx) <> ''
        AND COALESCE(LOWER(TRIM(a.writemade)), '') <> 'deleted'
    `;
    
    const values = [];
    let paramIndex = 1;
    
    // User access filter
    if (!isAdmin || isAdmin === 'false') {
      if (email) {
        query += `
          AND EXISTS (
            SELECT 1 FROM grouptbl g 
            WHERE (
              LOWER(TRIM(g.emailx)) = LOWER(TRIM($${paramIndex}))
              OR LOWER(TRIM(g.access3)) = LOWER(TRIM($${paramIndex}))
            )
            AND (g.storecode = a.storecode OR g.storecode = 'All' OR g.storecode IS NULL)
            AND COALESCE(LOWER(TRIM(g.writemade)), '') <> 'deleted'
          )
        `;
        values.push(email);
        paramIndex += 1;
      }
    }
    
    // BU filter
    if (bus) {
      const buArray = Array.isArray(bus) ? bus : bus.split(',').map(b => b.trim());
      const hasAllBUs = buArray.includes('All');
      
      if (buArray.length > 0 && !hasAllBUs) {
        const placeholders = buArray.map((_, i) => `$${paramIndex + i}`).join(',');
        query += ` AND a.bu IN (${placeholders})`;
        values.push(...buArray);
        paramIndex += buArray.length;
      }
    }
    
    query += ` ORDER BY a.regionx ASC`;
    
    const result = await pool.query(query, values);
    
    const regions = result.rows.map(row => row.regionx).filter(Boolean);
    res.json({ success: true, regions });
    
  } catch (err) {
    console.error("❌ Filtered Regions Error:", err.message);
    res.status(500).json({ 
      success: false, 
      message: "Failed to fetch filtered regions: " + err.message 
    });
  }
});

// ==========================
// FILTERED BUSINESS UNITS (by Region)
// ==========================
router.get("/api/:dept/filtered-bus", async (req, res) => {
  try {
    const { dept } = req.params;
    const { regions, email, isAdmin } = req.query;
    
    let query = `
      SELECT DISTINCT a.bu 
      FROM areatbl a
      WHERE a.bu IS NOT NULL 
        AND TRIM(a.bu) <> ''
        AND COALESCE(LOWER(TRIM(a.writemade)), '') <> 'deleted'
    `;
    
    const values = [];
    let paramIndex = 1;
    
    // User access filter
    if (!isAdmin || isAdmin === 'false') {
      if (email) {
        query += `
          AND EXISTS (
            SELECT 1 FROM grouptbl g 
            WHERE (
              LOWER(TRIM(g.emailx)) = LOWER(TRIM($${paramIndex}))
              OR LOWER(TRIM(g.access3)) = LOWER(TRIM($${paramIndex}))
            )
            AND (g.storecode = a.storecode OR g.storecode = 'All' OR g.storecode IS NULL)
            AND COALESCE(LOWER(TRIM(g.writemade)), '') <> 'deleted'
          )
        `;
        values.push(email);
        paramIndex += 1;
      }
    }
    
    // Region filter
    if (regions) {
      const regionArray = Array.isArray(regions) ? regions : regions.split(',').map(r => r.trim());
      const hasAllRegions = regionArray.includes('All');
      
      if (regionArray.length > 0 && !hasAllRegions) {
        const placeholders = regionArray.map((_, i) => `$${paramIndex + i}`).join(',');
        query += ` AND a.regionx IN (${placeholders})`;
        values.push(...regionArray);
        paramIndex += regionArray.length;
      }
    }
    
    query += ` ORDER BY a.bu ASC`;
    
    const result = await pool.query(query, values);
    
    const bus = result.rows.map(row => row.bu).filter(Boolean);
    res.json({ success: true, bus });
    
  } catch (err) {
    console.error("❌ Filtered BUs Error:", err.message);
    res.status(500).json({ 
      success: false, 
      message: "Failed to fetch filtered BUs: " + err.message 
    });
  }
});

// ==========================
// ✅ FIXED: GET STORES - TAMANG FILTERING (OR condition sa Regions)
// ==========================
router.get("/api/:dept/stores", async (req, res) => {
  try {
    const { dept } = req.params;
    const { regions, bus, email, isAdmin } = req.query;
    
    console.log("📋 STORES REQUEST received");
    
    let query = `
      SELECT DISTINCT a.storecode, a.storename, a.regionx, a.bu
      FROM areatbl a
      WHERE a.storecode IS NOT NULL 
        AND TRIM(a.storecode) <> ''
        AND COALESCE(LOWER(TRIM(a.writemade)), '') <> 'deleted'
    `;
    
    const values = [];
    let paramIndex = 1;
    
    // ===== USER ACCESS FILTER =====
    if (!isAdmin || isAdmin === 'false') {
      if (email) {
        query += `
          AND EXISTS (
            SELECT 1 FROM grouptbl g 
            WHERE (
              LOWER(TRIM(g.emailx)) = LOWER(TRIM($${paramIndex}))
              OR LOWER(TRIM(g.access3)) = LOWER(TRIM($${paramIndex}))
            )
            AND (g.storecode = a.storecode OR g.storecode = 'All' OR g.storecode IS NULL)
            AND COALESCE(LOWER(TRIM(g.writemade)), '') <> 'deleted'
          )
        `;
        values.push(email);
        paramIndex += 1;
      }
    }
    
    // ===== BU FILTER =====
    if (bus) {
      const buArray = Array.isArray(bus) ? bus : bus.split(',').map(b => b.trim());
      const hasAllBUs = buArray.includes('All');
      
      if (buArray.length > 0 && !hasAllBUs) {
        const placeholders = buArray.map((_, i) => `$${paramIndex + i}`).join(',');
        query += ` AND a.bu IN (${placeholders})`;
        values.push(...buArray);
        paramIndex += buArray.length;
        console.log(`✅ Filtering by BU(s)`);
      }
    }
    
    // ===== REGION FILTER - GUMAGAMIT NG "OR" =====
    if (regions) {
      const regionArray = Array.isArray(regions) ? regions : regions.split(',').map(r => r.trim());
      const hasAllRegions = regionArray.includes('All');
      
      if (regionArray.length > 0 && !hasAllRegions) {
        // ✅ GUMAGAMIT NG "IN" - ito ay OR condition
        const placeholders = regionArray.map((_, i) => `$${paramIndex + i}`).join(',');
        query += ` AND a.regionx IN (${placeholders})`;
        values.push(...regionArray);
        paramIndex += regionArray.length;
        console.log(`✅ Filtering by region(s) using OR condition`);
      } else if (hasAllRegions) {
        console.log("✅ 'All' regions selected - no region filter applied");
      }
    } else {
      console.log("⚠️ No regions selected - showing stores from all regions");
    }
    
    query += ` ORDER BY a.storecode ASC`;
    
    console.log("🔍 EXECUTING QUERY");
    console.log("📊 QUERY VALUES prepared");
    
    const result = await pool.query(query, values);
    
    const options = result.rows.map(row => ({
      storecode: row.storecode,
      storename: row.storename || row.storecode,
      regionx: row.regionx || "",
      bu: row.bu || ""
    }));
    
    console.log(`✅ STORES FOUND`);
    console.log(`📊 FILTERS APPLIED`);
    console.log(`📊 SAMPLE STORES prepared`);
    
    res.json({ 
      success: true,
      options: options || [],
      count: options.length,
      filters: {
        regions: regions || "none",
        bus: bus || "none"
      }
    });
    
  } catch (err) {
    console.error("❌ Stores Error:", err.message);
    res.status(500).json({ 
      success: false,
      message: "Failed to fetch stores: " + err.message 
    });
  }
});

// ==========================
// FILTERED STORES (with userType parameter)
// ==========================
router.get("/api/:dept/filtered-stores", async (req, res) => {
  try {
    const { dept } = req.params;
    const { email, userType, regions, bus } = req.query;
    
    console.log("📋 FILTERED STORES REQUEST received");
    
    // Check if user has full access (SuperAdmin, Admin, FES)
    const fullAccessTypes = ["SuperAdmin", "Admin", "FES"];
    const hasFullAccess = userType && typeof userType === 'string' && fullAccessTypes.includes(userType.trim());
    
    let query = `
      SELECT DISTINCT a.storecode, a.storename, a.regionx, a.bu
      FROM areatbl a
      WHERE a.storecode IS NOT NULL 
        AND TRIM(a.storecode) <> ''
        AND COALESCE(LOWER(TRIM(a.writemade)), '') <> 'deleted'
    `;
    
    const values = [];
    let paramIndex = 1;
    
    // ===== USER ACCESS FILTER =====
    if (!hasFullAccess && email) {
      query += `
        AND EXISTS (
          SELECT 1 FROM grouptbl g 
          WHERE (
            LOWER(TRIM(g.emailx)) = LOWER(TRIM($${paramIndex}))
            OR LOWER(TRIM(g.access3)) = LOWER(TRIM($${paramIndex}))
          )
          AND (g.storecode = a.storecode OR g.storecode = 'All' OR g.storecode IS NULL)
          AND COALESCE(LOWER(TRIM(g.writemade)), '') <> 'deleted'
        )
      `;
      values.push(email);
      paramIndex += 1;
    }
    
    // ===== BU FILTER =====
    if (bus) {
      const buArray = Array.isArray(bus) ? bus : bus.split(',').map(b => b.trim());
      const hasAllBUs = buArray.includes('All');
      
      if (buArray.length > 0 && !hasAllBUs) {
        const placeholders = buArray.map((_, i) => `$${paramIndex + i}`).join(',');
        query += ` AND a.bu IN (${placeholders})`;
        values.push(...buArray);
        paramIndex += buArray.length;
      }
    }
    
    // ===== REGION FILTER - GUMAGAMIT NG "OR" =====
    if (regions) {
      const regionArray = Array.isArray(regions) ? regions : regions.split(',').map(r => r.trim());
      const hasAllRegions = regionArray.includes('All');
      
      if (regionArray.length > 0 && !hasAllRegions) {
        // ✅ GUMAGAMIT NG "IN" - OR condition
        const placeholders = regionArray.map((_, i) => `$${paramIndex + i}`).join(',');
        query += ` AND a.regionx IN (${placeholders})`;
        values.push(...regionArray);
        paramIndex += regionArray.length;
      }
    }
    
    query += ` ORDER BY a.storecode ASC`;
    
    console.log("🔍 EXECUTING QUERY");
    console.log("📊 QUERY VALUES prepared");
    
    const result = await pool.query(query, values);
    
    const stores = result.rows.map(row => ({
      storecode: row.storecode,
      storename: row.storename || row.storecode,
      regionx: row.regionx || "",
      bu: row.bu || ""
    }));
    
    console.log(`✅ FILTERED STORES FOUND`);
    console.log("📊 STORES ACCESS TYPE checked");
    
    res.json({ 
      success: true, 
      stores: stores,
      options: stores,
      hasFullAccess: hasFullAccess,
      count: stores.length,
      filters: {
        regions: regions || "none",
        bus: bus || "none"
      }
    });
    
  } catch (err) {
    console.error("❌ Filtered Stores Error:", err.message);
    console.error("❌ Error Details:", err);
    
    res.status(500).json({ 
      success: false, 
      message: "Failed to fetch filtered stores: " + err.message 
    });
  }
});

// ==========================
// USER STORES (Get stores specifically for a user)
// ==========================
router.get("/api/:dept/user-stores", async (req, res) => {
  try {
    const { dept } = req.params;
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email parameter is required"
      });
    }
    
    console.log("👤 USER STORES REQUEST received");
    
    const query = `
      SELECT DISTINCT a.storecode, a.storename, a.regionx, a.bu
      FROM areatbl a
      INNER JOIN grouptbl g ON (
        g.storecode = a.storecode 
        OR g.storecode = 'All' 
        OR g.storecode IS NULL
      )
      WHERE a.storecode IS NOT NULL 
        AND TRIM(a.storecode) <> ''
        AND COALESCE(LOWER(TRIM(a.writemade)), '') <> 'deleted'
        AND COALESCE(LOWER(TRIM(g.writemade)), '') <> 'deleted'
        AND (
          LOWER(TRIM(g.emailx)) = LOWER(TRIM($1))
          OR LOWER(TRIM(g.access3)) = LOWER(TRIM($1))
        )
      ORDER BY a.storecode ASC
    `;
    
    const values = [email];
    
    const result = await pool.query(query, values);
    
    const stores = result.rows.map(row => ({
      storecode: row.storecode,
      storename: row.storename || row.storecode,
      regionx: row.regionx || "",
      bu: row.bu || ""
    }));
    
    console.log(`✅ USER STORES FOUND`);
    
    res.json({ 
      success: true, 
      stores: stores,
      options: stores,
      count: stores.length
    });
    
  } catch (err) {
    console.error("❌ User Stores Error:", err.message);
    
    res.status(500).json({ 
      success: false, 
      message: "Failed to fetch user stores: " + err.message 
    });
  }
});

export default router;