// routes/vendor.routes.js
import express from "express";
import db from "../utils/database.js";

const router = express.Router();

// ==========================
// GET ALL VENDORS - WITH PERMISSION CHECK
// ==========================
router.get("/", async (req, res) => {
  console.log("📥 GET /api/vendors - Fetching all vendors");
  
  try {
    // Get writer email from headers
    const writerEmail = req.headers['x-writer-email'] || req.headers['X-Writer-Email'] || req.query.writerEmail;
    
    if (!writerEmail) {
      return res.status(400).json({
        success: false,
        message: "Writer email is required"
      });
    }
    
    console.log(`📧 Writer email: ${writerEmail}`);
    
    // 1. Get writer's department
    const writerDeptQuery = `
      SELECT "deptx"
      FROM accesstbl
      WHERE LOWER("EmailAddress") = LOWER($1)
        AND "userstatus" = 'Active'
      LIMIT 1
    `;
    
    const writerResult = await db.query(writerDeptQuery, [writerEmail]);
    
    if (writerResult.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: "User not found or inactive"
      });
    }
    
    const writerDept = writerResult.rows[0].deptx;
    console.log(`👤 Writer department: ${writerDept}`);
    
    // 2. Check if writer's department can access Vendor records
    // Vendor has: access1=IT-Dev, access2=IT-Admin, access3=dcadmin, access4=dcstaff
    const vendorAccessQuery = `
      SELECT "access1", "access2", "access3", "access4"
      FROM accesstbl
      WHERE "deptx" = 'Vendor'
        AND "userstatus" = 'Active'
      LIMIT 1
    `;
    
    const vendorAccessResult = await db.query(vendorAccessQuery);
    
    if (vendorAccessResult.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: "Vendor access configuration not found"
      });
    }
    
    const vendorAccess = vendorAccessResult.rows[0];
    const allowedDepts = [
      vendorAccess.access1,
      vendorAccess.access2,
      vendorAccess.access3,
      vendorAccess.access4
    ].filter(dept => dept && dept.trim() !== '');
    
    console.log(`🔐 Allowed departments for Vendor: ${allowedDepts.join(', ')}`);
    
    // 3. Check if writer's department is in allowed list
    if (!allowedDepts.includes(writerDept)) {
      return res.status(403).json({
        success: false,
        message: `Your department (${writerDept}) does not have permission to access Vendor records`,
        allowedDepartments: allowedDepts
      });
    }
    
    console.log(`✅ Permission granted for ${writerDept}`);
    
    // 4. Fetch vendors
    const sql = `
      SELECT 
        usertype,
        status,
        vendorstatus,
        companyx,
        "EmailAddress",
        "UserAccount",
        "StoreCode",
        "StoreDescription",
        deptx,
        contactno,
        countx,
        access1,
        writermade,
        registraremail,
        datemade
      FROM accesstbl
      WHERE usertype = 'External'
        AND deptx = 'Vendor'
        AND "StoreCode" = '8905'
      ORDER BY datemade DESC, "UserAccount" ASC
    `;
    
    const result = await db.query(sql);
    
    console.log(`✅ Found ${result.rows.length} vendors`);
    
    res.json({
      success: true,
      vendors: result.rows,
      writerDepartment: writerDept,
      hasPermission: true
    });
    
  } catch (err) {
    console.error("GET VENDORS ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch vendors",
      error: err.message
    });
  }
});

// ==========================
// CHECK IF USER ACCOUNT EXISTS
// ==========================
router.get("/check/:userAccount", async (req, res) => {
  const { userAccount } = req.params;
  console.log(`📥 GET /api/vendors/check/${userAccount}`);
  
  try {
    const sql = `
      SELECT 
        "UserAccount",
        companyx
      FROM accesstbl
      WHERE "UserAccount" = $1
        AND usertype = 'External'
        AND deptx = 'Vendor'
      LIMIT 1
    `;
    
    const result = await db.query(sql, [userAccount]);
    
    if (result.rows.length > 0) {
      console.log(`✅ User account exists: ${userAccount}`);
      res.json({
        success: true,
        exists: true,
        companyx: result.rows[0].companyx
      });
    } else {
      console.log(`✅ User account does not exist: ${userAccount}`);
      res.json({
        success: true,
        exists: false
      });
    }
    
  } catch (err) {
    console.error("CHECK USER ACCOUNT ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to check user account",
      error: err.message
    });
  }
});

// ==========================
// ADD NEW VENDOR
// ==========================
router.post("/", async (req, res) => {
  console.log("📥 POST /api/vendors - Adding new vendor");
  
  try {
    const {
      UserAccount,
      EmailAddress,
      companyx,
      contactno,
      usertype = "External",
      status = "Open",
      StoreCode = "8905",
      deptx = "Vendor",
      countx = 0,
      vendorstatus = "Active"
    } = req.body;
    
    // Validation
    if (!UserAccount || !EmailAddress || !companyx || !contactno) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (typeof EmailAddress !== 'string') {
      return res.status(400).json({ success: false, message: "Invalid email format" });
    }
    
    // Check if user account already exists
    const checkSql = `
      SELECT "UserAccount"
      FROM accesstbl
      WHERE "UserAccount" = $1
        AND usertype = 'External'
        AND deptx = 'Vendor'
      LIMIT 1
    `;
    
    const checkResult = await db.query(checkSql, [UserAccount]);
    
    if (checkResult.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: "User account already exists"
      });
    }
    
    // Insert new vendor with trigger logic
    const writerEmail = req.headers['x-writer-email'] || req.headers['X-Writer-Email'] || "system@robinsonsappliances.com.ph";
    const writerName = req.headers['x-writer-name'] || req.headers['X-Writer-Name'] || "System";
    
    // Apply trigger logic for Vendor department
    const access1 = "IT-Dev";
    const access2 = "IT-Admin";
    const access3 = "dcadmin";
    const access4 = "dcstaff";
    
    const insertSql = `
      INSERT INTO accesstbl (
        usertype,
        status,
        vendorstatus,
        companyx,
        "EmailAddress",
        "UserAccount",
        "StoreCode",
        "StoreDescription",
        deptx,
        contactno,
        countx,
        writermade,
        registraremail,
        datemade,
        access1,
        access2,
        access3,
        access4,
        userstatus
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, CURRENT_TIMESTAMP, $14, $15, $16, $17, 'Active')
      RETURNING *
    `;
    
    const result = await db.query(insertSql, [
      usertype,
      status,
      vendorstatus,
      companyx,
      EmailAddress.toLowerCase().trim(),
      UserAccount,
      StoreCode,
      "", // StoreDescription empty by default
      deptx,
      contactno,
      countx,
      writerEmail,
      writerName,
      access1,
      access2,
      access3,
      access4
    ]);
    
    console.log(`✅ Vendor added successfully to accesstbl: ${UserAccount}`);
    
    // Insert into grouptbl
    const groupSql = `
      INSERT INTO grouptbl (
        emailx,
        dcinbound,
        datewrite,
        writeby,
        writemade
      )
      VALUES ($1, $2, NOW(), $3, $4)
    `;
    
    await db.query(groupSql, [
      EmailAddress.toLowerCase().trim(),
      'Yes',
      EmailAddress.toLowerCase().trim(),
      'Insertion'
    ]);
    
    console.log(`✅ Vendor added successfully to grouptbl: ${EmailAddress}`);
    
    res.json({
      success: true,
      message: "Vendor added successfully",
      vendor: result.rows[0]
    });
    
  } catch (err) {
    console.error("ADD VENDOR ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to add vendor",
      error: err.message
    });
  }
});

// ==========================
// UPDATE VENDOR
// ==========================
router.put("/:userAccount", async (req, res) => {
  const { userAccount } = req.params;
  console.log(`📥 PUT /api/vendors/${userAccount} - Updating vendor`);
  
  try {
    const {
      EmailAddress,
      companyx,
      contactno,
      status,
      vendorstatus
    } = req.body;
    
    if (typeof EmailAddress !== 'string') {
      return res.status(400).json({ success: false, message: "Invalid email format" });
    }

    const writerEmail = req.headers['x-writer-email'] || req.headers['X-Writer-Email'] || "system@robinsonsappliances.com.ph";
    const writerName = req.headers['x-writer-name'] || req.headers['X-Writer-Name'] || "System";
    
    const updateSql = `
      UPDATE accesstbl
      SET 
        "EmailAddress" = $1,
        companyx = $2,
        contactno = $3,
        status = $4,
        vendorstatus = $5,
        writermade = $6,
        registraremail = $7,
        datemade = CURRENT_TIMESTAMP
      WHERE "UserAccount" = $8
        AND usertype = 'External'
        AND deptx = 'Vendor'
      RETURNING *
    `;
    
    const result = await db.query(updateSql, [
      EmailAddress.toLowerCase().trim(),
      companyx,
      contactno,
      status,
      vendorstatus,
      writerName,
      writerEmail,
      userAccount
    ]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found"
      });
    }
    
    console.log(`✅ Vendor updated successfully: ${userAccount}`);
    
    res.json({
      success: true,
      message: "Vendor updated successfully",
      vendor: result.rows[0]
    });
    
  } catch (err) {
    console.error("UPDATE VENDOR ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to update vendor",
      error: err.message
    });
  }
});

// ==========================
// DELETE VENDOR (REMOVED - USE PUT TO DEACTIVATE)
// ==========================

// ==========================
// TEST ENDPOINT
// ==========================
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "✅ VENDOR API is working!",
    timestamp: new Date().toISOString(),
    endpoints: [
      "GET /api/vendors - Get all vendors",
      "GET /api/vendors/check/:userAccount - Check if user account exists",
      "POST /api/vendors - Add new vendor",
      "PUT /api/vendors/:userAccount - Update vendor (including activate/deactivate)",
      "GET /api/vendors/test - Test endpoint"
    ]
  });
});

export default router;
