// routes/access.routes.js
import express from "express";
import db from "../utils/database.js";

const router = express.Router();

// ==========================
// CHECK IF EMAIL EXISTS IN accessTbl
// ==========================
router.post("/check-email", async (req, res) => {
  const { email } = req.body;
  console.log(`📥 POST /api/access/check-email - Email: ${email}`);
  
  try {
    if (!email || typeof email !== 'string' || email.trim() === '') {
      return res.status(400).json({
        success: false,
        message: "Email is required"
      });
    }
    
    // Check in accessTbl table
    const sql = `
      SELECT 
        "EmailAddress",
        "UserCode",
        "Department",
        "StoreCode",
        "AppCode",
        "CreatedDate"
      FROM accesstbl 
      WHERE "EmailAddress" = $1
      AND ("IsActive" = true OR "IsActive" IS NULL)
      LIMIT 1
    `;
    
    const result = await db.query(sql, [email.toLowerCase().trim()]);
    
    if (result.rows.length > 0) {
      const user = result.rows[0];
      console.log(`✅ Email exists: ${email}`);
      
      res.json({
        success: true,
        exists: true,
        message: `Email already registered. User: ${user.UserCode || 'N/A'}, Department: ${user.Department || 'N/A'}`,
        userData: user
      });
    } else {
      console.log(`✅ Email does not exist: ${email}`);
      
      res.json({
        success: true,
        exists: false,
        message: "Email is new. Ready for registration."
      });
    }
    
  } catch (err) {
    console.error("EMAIL CHECK ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to check email",
      error: err.message
    });
  }
});

// ==========================
// REGISTER USER
// ==========================
router.post("/register", async (req, res) => {
  console.log('📥 POST /api/access/register');
  
  try {
    const { 
      userCode, 
      userEmail, 
      department, 
      storeCodes, 
      apps,
      isExisting 
    } = req.body;
    
    // Validation
    if (!userCode || !userEmail || typeof userEmail !== 'string' || !department || !storeCodes || !apps) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }
    
    const writerEmailFromHeader = req.headers['x-writer-email'] || req.headers['X-Writer-Email'];
    const finalWriterEmail = writerEmailFromHeader || "system@robinsonsappliances.com.ph";
    
    if (isExisting) {
      // UPDATE existing user
      console.log(`🔄 Updating existing user: ${userEmail}`);
      
      // Delete existing permissions
      await db.query(
        `DELETE FROM accesstbl WHERE "EmailAddress" = $1`,
        [typeof userEmail === 'string' ? userEmail.toLowerCase().trim() : '']
      );
      
      // Insert new permissions
      const insertPromises = [];
      
      for (const storeCode of storeCodes) {
        for (const appCode of apps) {
          const insertSQL = `
            INSERT INTO accesstbl 
            ("UserCode", "EmailAddress", "Department", "StoreCode", "AppCode", "CreatedBy", "CreatedDate")
            VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
          `;
          
          insertPromises.push(
            db.query(insertSQL, [
              userCode,
              typeof userEmail === 'string' ? userEmail.toLowerCase().trim() : '',
              department,
              storeCode,
              appCode,
              finalWriterEmail
            ])
          );
        }
      }
      
      await Promise.all(insertPromises);
      
      res.json({
        success: true,
        message: `✅ User permissions updated successfully for ${userEmail}!`,
        action: "updated"
      });
      
    } else {
      // INSERT new user
      console.log(`➕ Registering new user: ${userEmail}`);
      
      const insertPromises = [];
      
      for (const storeCode of storeCodes) {
        for (const appCode of apps) {
          const insertSQL = `
            INSERT INTO accesstbl 
            ("UserCode", "EmailAddress", "Department", "StoreCode", "AppCode", "CreatedBy", "CreatedDate")
            VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
          `;
          
          insertPromises.push(
            db.query(insertSQL, [
              userCode,
              typeof userEmail === 'string' ? userEmail.toLowerCase().trim() : '',
              department,
              storeCode,
              appCode,
              finalWriterEmail
            ])
          );
        }
      }
      
      await Promise.all(insertPromises);
      
      res.json({
        success: true,
        message: `✅ New user registered successfully: ${userEmail}!`,
        action: "registered"
      });
    }
    
  } catch (err) {
    console.error("REGISTRATION ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to register user",
      error: err.message
    });
  }
});

// ==========================
// GET STORE OPTIONS
// ==========================
router.get("/stores/options", async (req, res) => {
  console.log(`📥 GET /api/access/stores/options`);
  
  try {
    const sql = `
      SELECT DISTINCT 
        "StoreCode",
        "StoreName"
      FROM storestbl 
      WHERE "IsActive" = true
      ORDER BY "StoreCode" ASC
    `;
    
    const result = await db.query(sql);
    
    res.json({
      success: true,
      options: result.rows || []
    });
    
  } catch (err) {
    console.error("STORE OPTIONS ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch store options",
      error: err.message
    });
  }
});

// ==========================
// GET APP OPTIONS
// ==========================
router.get("/apps/options", async (req, res) => {
  console.log(`📥 GET /api/access/apps/options`);
  
  try {
    const sql = `
      SELECT DISTINCT 
        "AppCode",
        "AppName"
      FROM appstbl 
      WHERE "IsActive" = true
      ORDER BY "AppName" ASC
    `;
    
    const result = await db.query(sql);
    
    res.json({
      success: true,
      options: result.rows || []
    });
    
  } catch (err) {
    console.error("APP OPTIONS ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch app options",
      error: err.message
    });
  }
});

export default router;