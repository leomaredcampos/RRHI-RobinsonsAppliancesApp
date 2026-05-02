// backend/routes/pia-copy.routes.js - COMPLETE FIXED VERSION
import express from "express";
import db from "../utils/database.js";
import cors from "cors";

const router = express.Router();

// ========== CORS MIDDLEWARE ==========
router.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'x-writer-email', 'x-user-email', 'X-Writer-Email', 'X-User-Email', 'email'],
  credentials: false
}));

// ========== VALIDATE EMAIL ==========
router.get("/validate-email", async (req, res) => {
  try {
    const { email } = req.query;
    
    if (!email) {
      return res.json({
        success: false,
        message: "Email parameter is required"
      });
    }
    
    const sql = `
      SELECT "EmailAddress" 
      FROM accesstbl 
      WHERE LOWER("EmailAddress") = LOWER($1)
      AND LOWER(TRIM(userstatus)) = 'active'
      LIMIT 1
    `;
    
    const result = await db.query(sql, [email]);
    
    if (result.rows.length > 0) {
      const user = result.rows[0];
      res.json({
        success: true,
        valid: true,
        email: user.EmailAddress,
        message: `✅ Email "${email}" is valid and active`
      });
    } else {
      res.json({
        success: true,
        valid: false,
        message: `❌ Invalid Email: "${email}" is not registered or inactive`
      });
    }
    
  } catch (err) {
    console.error("❌ VALIDATE-EMAIL ERROR:", err.message);
    res.status(500).json({
      success: false,
      message: "Database error: " + err.message
    });
  }
});

// ========== GET ALL PIASETUP ==========
router.get("/all-piasetup", async (req, res) => {
  try {
    console.log("📋 GET ALL PIASETUP REQUEST");
    
    const sql = `
      SELECT 
        id,
        sheetname,
        useremail,
        rowwithnumber,
        promotype,
        categoryx,
        rowstart,
        writeremail,
        writemade,
        datemade,
        fromemail
      FROM piasetup 
      ORDER BY datemade DESC
      LIMIT 100
    `;
    
    const result = await db.query(sql);
    
    console.log(`✅ Found ${result.rows.length} records from piasetup table`);
    
    res.json({
      success: true,
      message: `✅ Retrieved ${result.rows.length} piasetup records`,
      options: result.rows
    });
    
  } catch (err) {
    console.error("❌ GET ALL PIASETUP ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Database error: " + err.message
    });
  }
});

// ========== GET SHEETNAMES FROM PIASETUP ==========
router.get("/sheetnames", async (req, res) => {
  try {
    console.log("📋 GET SHEETNAMES FROM PIASETUP");
    
    const sql = `
      SELECT DISTINCT sheetname
      FROM piasetup 
      WHERE sheetname IS NOT NULL 
      AND TRIM(sheetname) != ''
      ORDER BY sheetname
    `;
    
    const result = await db.query(sql);
    const sheetnames = result.rows.map(row => row.sheetname);
    
    console.log(`✅ Found ${sheetnames.length} sheetnames from piasetup`);
    
    res.json({
      success: true,
      options: sheetnames,
      count: sheetnames.length
    });
    
  } catch (err) {
    console.error("❌ SHEETNAMES ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Database error: " + err.message
    });
  }
});

// ========== HELPER FUNCTION: INSERT TO PIADELETED ==========
const insertToPiadeleted = async (deletedRecord, writerEmail) => {
  console.log("📝 INSERT TO PIADELETED STARTED");
  
  try {
    console.log("📊 Data to archive:", {
      sheetname: deletedRecord.sheetname,
      useremail: deletedRecord.useremail,
      promotype: deletedRecord.promotype,
      categoryx: deletedRecord.categoryx,
      rowstart: deletedRecord.rowstart,
      rowwithnumber: deletedRecord.rowwithnumber,
      writerEmail: writerEmail
    });

    // Convert values to proper types
    const sheetname = deletedRecord.sheetname || "";
    const useremail = deletedRecord.useremail || "";
    const promotype = deletedRecord.promotype || "";
    const categoryx = deletedRecord.categoryx || "";
    const rowstart = deletedRecord.rowstart ? parseInt(deletedRecord.rowstart) : 0;
    const rowwithnumber = deletedRecord.rowwithnumber ? parseInt(deletedRecord.rowwithnumber) : 0;
    const finalWriterEmail = writerEmail || "system@robinsonsappliances.com.ph";

    const insertSQL = `
      INSERT INTO piadeleted 
      (sheetname, useremail, promotype, categoryx, rowstart, rowwithnumber, writeremail, datemade)
      VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
      RETURNING id
    `;
    
    const insertValues = [
      sheetname,
      useremail,
      promotype,
      categoryx,
      rowstart,
      rowwithnumber,
      finalWriterEmail
    ];
    
    console.log("🔍 Executing SQL:", insertSQL);
    console.log("🔍 With values:", insertValues);
    
    const result = await db.query(insertSQL, insertValues);
    
    const insertedId = result.rows[0]?.id;
    console.log("✅ INSERT SUCCESS! ID:", insertedId);
    
    return {
      success: true,
      deletedId: insertedId
    };
    
  } catch (err) {
    console.error("❌ INSERT TO PIADELETED ERROR:", err.message);
    console.error("❌ Error details:", err);
    
    return {
      success: false,
      error: err.message
    };
  }
};

// ========== DELETE PIASETUP (WITH PIADELETED INSERT) ==========
router.delete("/delete-piasetup", async (req, res) => {
  console.log("=".repeat(60));
  console.log("🗑️  DELETE OPERATION STARTED");
  console.log("=".repeat(60));
  
  try {
    const { id } = req.query;
    const writerEmail = req.headers['x-writer-email'] || 
                       req.headers['X-Writer-Email'] ||
                       "system@robinsonsappliances.com.ph";
    
    console.log("📥 Request details:", { id, writerEmail });
    
    if (!id) {
      console.log("❌ ERROR: No ID provided");
      return res.status(400).json({
        success: false,
        message: "ID is required"
      });
    }
    
    // STEP 1: GET THE RECORD FROM PIASETUP
    console.log("\n🔍 STEP 1: Getting record from piasetup...");
    const checkSql = `
      SELECT 
        id,
        sheetname,
        useremail,
        rowwithnumber,
        promotype,
        categoryx,
        rowstart,
        writeremail
      FROM piasetup 
      WHERE id = $1
    `;
    
    const checkResult = await db.query(checkSql, [id]);
    
    if (checkResult.rows.length === 0) {
      console.log("❌ ERROR: Record not found with ID:", id);
      return res.status(404).json({
        success: false,
        message: "Record not found"
      });
    }
    
    const record = checkResult.rows[0];
    console.log("✅ Record found:", record);
    
    // STEP 2: INSERT TO PIADELETED (ITO MUNA!)
    console.log("\n📝 STEP 2: Inserting to piadeleted (BEFORE delete)...");
    const piadeletedResult = await insertToPiadeleted(record, writerEmail);
    
    if (!piadeletedResult.success) {
      console.log("⚠️ WARNING: Failed to insert to piadeleted:", piadeletedResult.error);
      console.log("⚠️ But will continue with delete from piasetup");
    } else {
      console.log("✅ Successfully inserted to piadeleted! ID:", piadeletedResult.deletedId);
    }
    
    // STEP 3: DELETE FROM PIASETUP (ITO NA PAGKATAPOS NG INSERT)
    console.log("\n🗑️ STEP 3: Deleting from piasetup...");
    const deleteSql = `
      DELETE FROM piasetup 
      WHERE id = $1
      RETURNING id, sheetname, useremail
    `;
    
    const deleteResult = await db.query(deleteSql, [id]);
    
    if (deleteResult.rows.length === 0) {
      console.log("❌ ERROR: Failed to delete from piasetup");
      return res.status(500).json({
        success: false,
        message: "Failed to delete from piasetup"
      });
    }
    
    console.log("✅ Successfully deleted from piasetup:", deleteResult.rows[0]);
    
    // STEP 4: VERIFY THE INSERT
    console.log("\n🔍 STEP 4: Verifying piadeleted insert...");
    if (piadeletedResult.success && piadeletedResult.deletedId) {
      const verifySql = `SELECT id, sheetname FROM piadeleted WHERE id = $1`;
      const verifyResult = await db.query(verifySql, [piadeletedResult.deletedId]);
      
      if (verifyResult.rows.length > 0) {
        console.log("✅ VERIFIED: Record exists in piadeleted:", verifyResult.rows[0]);
      } else {
        console.log("⚠️ WARNING: Record not found in piadeleted after insert");
      }
    }
    
    console.log("\n" + "=".repeat(60));
    console.log("✅ DELETE OPERATION COMPLETED SUCCESSFULLY");
    console.log("=".repeat(60));
    
    res.json({
      success: true,
      message: `✅ Successfully deleted "${record.sheetname}" for ${record.useremail}`,
      deletedId: id,
      archivedToPiadeleted: piadeletedResult.success,
      piadeletedId: piadeletedResult.deletedId,
      piadeletedError: piadeletedResult.error,
      data: record
    });
    
  } catch (err) {
    console.error("\n❌ DELETE ERROR:", err.message);
    console.error("❌ Full error:", err);
    
    res.status(500).json({
      success: false,
      message: "Database error: " + err.message
    });
  }
});

// ========== SAVE PIASETUP ==========
router.post("/save-piasetup", async (req, res) => {
  try {
    const { 
      sheetname, 
      useremail, 
      rowwithnumber, 
      promotype, 
      categoryx, 
      rowstart 
    } = req.body;
    
    const writerEmail = req.headers['x-writer-email'] || 
                       req.headers['X-Writer-Email'] ||
                       "system@robinsonsappliances.com.ph";
    
    console.log("📋 SAVE PIASETUP REQUEST:", {
      sheetname,
      useremail,
      rowwithnumber,
      promotype,
      categoryx,
      rowstart,
      writerEmail
    });

    if (!sheetname || !useremail) {
      return res.status(400).json({
        success: false,
        message: "Sheet Name and User Email are required"
      });
    }

    // CHECK USER EMAIL
    try {
      const checkUserSQL = `
        SELECT "EmailAddress" FROM accesstbl 
        WHERE LOWER("EmailAddress") = LOWER($1)
        AND LOWER(TRIM(userstatus)) = 'active'
        LIMIT 1
      `;
      
      const checkResult = await db.query(checkUserSQL, [useremail]);
      
      if (checkResult.rows.length === 0) {
        return res.json({
          success: false,
          message: `Invalid Email: "${useremail}" is not registered in the system`
        });
      }
    } catch (userError) {
      console.error("User check error:", userError);
      return res.status(500).json({
        success: false,
        message: "Error checking user existence"
      });
    }

    // INSERT INTO PIASETUP
    try {
      const insertSQL = `
        INSERT INTO piasetup 
        (sheetname, useremail, rowwithnumber, promotype, categoryx, rowstart, 
         writeremail, writemade, datemade)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP)
        RETURNING id
      `;
      
      const insertValues = [
        sheetname,
        useremail,
        rowwithnumber || "0",
        promotype || "",
        categoryx || "",
        rowstart || "0",
        writerEmail,
        "Inserted via pia-copy"
      ];
      
      console.log("🔍 INSERT VALUES:", insertValues);
      
      const result = await db.query(insertSQL, insertValues);
      
      console.log("✅ Successfully inserted to piasetup table");
      
      res.json({
        success: true,
        message: `✅ PIASETUP saved successfully for ${useremail}`,
        data: {
          id: result.rows[0]?.id,
          sheetname: sheetname,
          useremail: useremail,
          rowwithnumber: rowwithnumber || "0",
          promotype: promotype || "",
          categoryx: categoryx || "",
          rowstart: rowstart || "0"
        }
      });
      
    } catch (insertError) {
      console.error("❌ INSERT ERROR:", insertError);
      
      res.status(500).json({
        success: false,
        message: "Database error: " + insertError.message
      });
    }

  } catch (err) {
    console.error("SAVE PIASETUP ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Save operation failed: " + err.message
    });
  }
});

// ========== COPY SETUP TO ANOTHER USER ==========
router.post("/copy-setup-to-user", async (req, res) => {
  try {
    const { 
      sourceId, 
      targetEmail,
      sheetname,
      rowwithnumber,
      promotype,
      categoryx,
      rowstart
    } = req.body;
    
    const writerEmail = req.headers['x-writer-email'] || 
                       req.headers['X-Writer-Email'] ||
                       "system@robinsonsappliances.com.ph";
    
    console.log("📋 COPY SETUP TO USER REQUEST:", {
      sourceId,
      targetEmail,
      sheetname,
      writerEmail
    });

    if (!sheetname || !targetEmail) {
      return res.status(400).json({
        success: false,
        message: "Sheet Name and Target Email are required"
      });
    }

    // CHECK TARGET EMAIL
    try {
      const checkUserSQL = `
        SELECT "EmailAddress" FROM accesstbl 
        WHERE LOWER("EmailAddress") = LOWER($1)
        AND LOWER(TRIM(userstatus)) = 'active'
        LIMIT 1
      `;
      
      const checkResult = await db.query(checkUserSQL, [targetEmail]);
      
      if (checkResult.rows.length === 0) {
        return res.json({
          success: false,
          message: `Invalid Email: "${targetEmail}" is not registered in the system`
        });
      }
    } catch (userError) {
      console.error("User check error:", userError);
      return res.status(500).json({
        success: false,
        message: "Error checking user existence"
      });
    }

    // INSERT INTO PIASETUP with target email
    try {
      const insertSQL = `
        INSERT INTO piasetup 
        (sheetname, useremail, rowwithnumber, promotype, categoryx, rowstart, 
         writeremail, writemade, datemade, fromemail)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP, $9)
        RETURNING id
      `;
      
      const insertValues = [
        sheetname,
        targetEmail,
        rowwithnumber || "0",
        promotype || "",
        categoryx || "",
        rowstart || "0",
        writerEmail,
        `Copied from ${sourceId ? 'record #' + sourceId : 'setup'}`,
        sourceId ? `from record ${sourceId}` : null
      ];
      
      console.log("🔍 COPY INSERT VALUES:", insertValues);
      
      const result = await db.query(insertSQL, insertValues);
      
      console.log("✅ Successfully copied setup to", targetEmail);
      
      res.json({
        success: true,
        message: `✅ Setup "${sheetname}" successfully copied to ${targetEmail}`,
        data: {
          id: result.rows[0]?.id,
          sheetname: sheetname,
          useremail: targetEmail,
          rowwithnumber: rowwithnumber || "0",
          promotype: promotype || "",
          categoryx: categoryx || "",
          rowstart: rowstart || "0"
        }
      });
      
    } catch (insertError) {
      console.error("❌ COPY INSERT ERROR:", insertError);
      
      res.status(500).json({
        success: false,
        message: "Database error: " + insertError.message
      });
    }

  } catch (err) {
    console.error("COPY SETUP TO USER ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Copy operation failed: " + err.message
    });
  }
});

// ========== BULK DELETE PIASETUP (WITH PIADELETED INSERT) ==========
router.delete("/bulk-delete-piasetup", async (req, res) => {
  console.log("=".repeat(60));
  console.log("🗑️  BULK DELETE OPERATION STARTED");
  console.log("=".repeat(60));
  
  try {
    const { ids } = req.body;
    const writerEmail = req.headers['x-writer-email'] || 
                       req.headers['X-Writer-Email'] ||
                       "system@robinsonsappliances.com.ph";
    
    console.log("📥 Bulk delete request:", { ids, writerEmail });
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      console.log("❌ ERROR: No IDs provided");
      return res.status(400).json({
        success: false,
        message: "Array of IDs is required"
      });
    }
    
    // STEP 1: GET ALL RECORDS
    console.log("\n🔍 STEP 1: Getting records from piasetup...");
    const getRecordsSql = `
      SELECT 
        id,
        sheetname,
        useremail,
        rowwithnumber,
        promotype,
        categoryx,
        rowstart,
        writeremail
      FROM piasetup 
      WHERE id = ANY($1::int[])
    `;
    
    const recordsResult = await db.query(getRecordsSql, [ids]);
    
    if (recordsResult.rows.length === 0) {
      console.log("❌ ERROR: No records found for IDs:", ids);
      return res.json({
        success: false,
        message: "No records found for the provided IDs"
      });
    }
    
    const recordsToDelete = recordsResult.rows;
    console.log(`✅ Found ${recordsToDelete.length} records to delete`);
    
    // STEP 2: INSERT EACH TO PIADELETED
    console.log("\n📝 STEP 2: Inserting each record to piadeleted...");
    let piadeletedSuccessCount = 0;
    let piadeletedFailedCount = 0;
    let piadeletedErrors = [];
    
    for (const record of recordsToDelete) {
      console.log(`  Processing record ID ${record.id}: ${record.sheetname}`);
      const piadeletedResult = await insertToPiadeleted(record, writerEmail);
      
      if (piadeletedResult.success) {
        piadeletedSuccessCount++;
        console.log(`  ✅ Inserted to piadeleted, ID: ${piadeletedResult.deletedId}`);
      } else {
        piadeletedFailedCount++;
        piadeletedErrors.push({ id: record.id, error: piadeletedResult.error });
        console.log(`  ⚠️ Failed to insert: ${piadeletedResult.error}`);
      }
    }
    
    // STEP 3: DELETE FROM PIASETUP
    console.log("\n🗑️ STEP 3: Deleting from piasetup...");
    const deleteSql = `
      DELETE FROM piasetup 
      WHERE id = ANY($1::int[])
      RETURNING id, sheetname, useremail
    `;
    
    const deleteResult = await db.query(deleteSql, [ids]);
    
    console.log(`✅ Deleted ${deleteResult.rows.length} records from piasetup`);
    
    console.log("\n" + "=".repeat(60));
    console.log("✅ BULK DELETE OPERATION COMPLETED");
    console.log("=".repeat(60));
    
    res.json({
      success: true,
      message: `✅ Successfully deleted ${deleteResult.rows.length} setup records`,
      deletedCount: deleteResult.rows.length,
      archivedToPiadeleted: piadeletedSuccessCount,
      piadeletedFailed: piadeletedFailedCount,
      piadeletedErrors: piadeletedErrors,
      deletedRecords: deleteResult.rows
    });
    
  } catch (err) {
    console.error("\n❌ BULK DELETE ERROR:", err.message);
    console.error("❌ Full error:", err);
    
    res.status(500).json({
      success: false,
      message: "Database error: " + err.message
    });
  }
});

// ========== GET PIADELETED RECORDS ==========
router.get("/piadeleted-records", async (req, res) => {
  try {
    console.log("📋 GET PIADELETED RECORDS REQUEST");
    
    const sql = `
      SELECT 
        id,
        sheetname,
        useremail,
        promotype,
        categoryx,
        rowstart,
        rowwithnumber,
        writeremail,
        datemade
      FROM piadeleted 
      ORDER BY datemade DESC
      LIMIT 100
    `;
    
    const result = await db.query(sql);
    
    console.log(`✅ Found ${result.rows.length} records from piadeleted table`);
    
    res.json({
      success: true,
      message: `✅ Retrieved ${result.rows.length} deleted records`,
      options: result.rows
    });
    
  } catch (err) {
    console.error("❌ GET PIADELETED ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Database error: " + err.message
    });
  }
});

// ========== DEBUG ENDPOINTS ==========
router.get("/debug/check-piadeleted", async (req, res) => {
  try {
    console.log("🔍 DEBUG: Checking piadeleted table");
    
    // Check count
    const countSql = `SELECT COUNT(*) as count FROM piadeleted`;
    const countResult = await db.query(countSql);
    const count = countResult.rows[0].count;
    
    // Get latest
    const latestSql = `
      SELECT id, sheetname, useremail, datemade 
      FROM piadeleted 
      ORDER BY datemade DESC 
      LIMIT 5
    `;
    const latestResult = await db.query(latestSql);
    
    // Check structure
    const structureSql = `
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'piadeleted' 
      ORDER BY ordinal_position
    `;
    const structureResult = await db.query(structureSql);
    
    console.log("📊 Piadeleted count:", count);
    console.log("📊 Latest records:", latestResult.rows);
    console.log("📊 Table structure:", structureResult.rows);
    
    res.json({
      success: true,
      piadeletedCount: count,
      latestRecords: latestResult.rows,
      tableStructure: structureResult.rows
    });
    
  } catch (err) {
    console.error("❌ DEBUG ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Debug error: " + err.message
    });
  }
});

router.post("/debug/test-insert", async (req, res) => {
  try {
    console.log("🧪 DEBUG: Test insert to piadeleted");
    
    const testData = {
      sheetname: "Test Sheet " + Date.now(),
      useremail: "test@example.com",
      promotype: "Regular",
      categoryx: "Test Category",
      rowstart: 10,
      rowwithnumber: 20,
      writeremail: "debug@test.com"
    };
    
    console.log("📊 Test data:", testData);
    
    const insertSQL = `
      INSERT INTO piadeleted 
      (sheetname, useremail, promotype, categoryx, rowstart, rowwithnumber, writeremail, datemade)
      VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
      RETURNING id
    `;
    
    const insertValues = [
      testData.sheetname,
      testData.useremail,
      testData.promotype,
      testData.categoryx,
      testData.rowstart,
      testData.rowwithnumber,
      testData.writeremail
    ];
    
    console.log("🔍 SQL:", insertSQL);
    console.log("🔍 Values:", insertValues);
    
    const result = await db.query(insertSQL, insertValues);
    
    console.log("✅ Test insert successful! ID:", result.rows[0]?.id);
    
    res.json({
      success: true,
      message: "Test insert successful!",
      insertedId: result.rows[0]?.id,
      testData: testData
    });
    
  } catch (err) {
    console.error("❌ TEST INSERT ERROR:", err.message);
    console.error("❌ Full error:", err);
    
    res.status(500).json({
      success: false,
      message: "Test insert failed: " + err.message,
      error: err.message
    });
  }
});

export default router;