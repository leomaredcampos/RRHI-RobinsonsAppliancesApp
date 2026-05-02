// backend/routes/ticket.routes.js
import express from "express";
import multer from "multer";
import pool from "../utils/database.js";
import fs from "fs";
import path from "path";

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Create uploads directory if it doesn't exist
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + extension);
  }
});

// ✅ FIXED: Added xlsx, xls, csv, txt to allowed file types
const fileFilter = (req, file, cb) => {
  // Accept only specific file types
  const allowedTypes = /jpeg|jpg|png|pdf|doc|docx|xlsx|xls|csv|txt/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    console.log(`❌ File type rejected: ${file.originalname}, MIME: ${file.mimetype}, Ext: ${path.extname(file.originalname)}`);
    cb(new Error('Error: File type not allowed! Allowed: jpeg, jpg, png, pdf, doc, docx, xlsx, xls, csv, txt'));
  }
};

const upload = multer({ 
  storage: storage,
  limits: { 
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: fileFilter
});

// ============= ADD MISSING CHECK-PASSKEY ENDPOINT =============
router.get("/api/check-passkey-status", async (req, res) => {
  try {
    const { email, lastCheck } = req.query;
    
    console.log("🔐 Check passkey status for:", email);
    
    // If you have a passkey system, check the database
    // For now, return basic response
    res.json({
      success: true,
      hasPasskey: false,
      timestamp: Date.now(),
      message: "Passkey system not implemented"
    });
  } catch (err) {
    console.error("❌ Check passkey error:", err);
    res.status(500).json({
      success: false,
      message: "Server error checking passkey status"
    });
  }
});

// ============= EXISTING TICKETS ENDPOINT (KEEP FOR COMPATIBILITY) =============
router.get("/api/tickets", async (req, res) => {
  try {
    const { department, email, accessx } = req.query;

    console.log("📋 FETCHING TICKETS WITH PARAMS:", {
      department,
      email,
      accessx
    });

    if (!department || !email) {
      return res.status(400).json({
        success: false,
        message: "Department and email are required"
      });
    }

    let query = `
      SELECT * FROM tickettbl 
      WHERE LOWER(TRIM(modulex)) = LOWER(TRIM($1))
        AND (
          LOWER(TRIM(emailx)) = LOWER(TRIM($2))
          OR LOWER(TRIM(access1)) = LOWER(TRIM($3))
          OR LOWER(TRIM(access2)) = LOWER(TRIM($3))
          OR LOWER(TRIM(access3)) = LOWER(TRIM($2))
        )
      ORDER BY daterequested DESC
    `;

    const values = [department, email, accessx || ''];

    console.log("🔍 EXECUTING QUERY:", query);
    console.log("📊 QUERY VALUES:", values);

    const result = await pool.query(query, values);

    console.log("✅ TICKETS FOUND:", result.rows.length);

    const tickets = result.rows.map(row => ({
      ticketno: row.ticketno,
      requestorname: row.requestorname,
      bu: row.bu,
      storecode: row.storecode,
      storename: row.storename,
      daterequested: row.daterequested,
      status: row.status,
      statusdate: row.statusdate,
      priorityx: row.priorityx,
      support: row.supportx,
      issuex: row.issuex
    }));

    res.json({
      success: true,
      tickets: tickets,
      count: tickets.length
    });
  } catch (err) {
    console.error("❌ Tickets Fetch Error:", err.message);
    console.error("❌ Error Details:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch tickets: " + err.message
    });
  }
});

// ============= NEW: PAGINATED TICKETS ENDPOINT =============
router.get("/api/tickets-paginated", async (req, res) => {
  try {
    const {
      department,
      email,
      accessx,
      limit = 20,
      offset = 0
    } = req.query;

    console.log("📋 FETCHING PAGINATED TICKETS WITH PARAMS:", {
      department,
      email,
      accessx,
      limit,
      offset
    });

    if (!department || !email) {
      return res.status(400).json({
        success: false,
        message: "Department and email are required"
      });
    }

    // COUNT TOTAL TICKETS
    const countQuery = `
      SELECT COUNT(*) as total FROM tickettbl 
      WHERE LOWER(TRIM(modulex)) = LOWER(TRIM($1))
        AND (
          LOWER(TRIM(emailx)) = LOWER(TRIM($2))
          OR LOWER(TRIM(access1)) = LOWER(TRIM($3))
          OR LOWER(TRIM(access2)) = LOWER(TRIM($3))
          OR LOWER(TRIM(access3)) = LOWER(TRIM($2))
        )
    `;

    const countValues = [department, email, accessx || ''];
    console.log("🔢 COUNT QUERY VALUES:", countValues);

    const countResult = await pool.query(countQuery, countValues);
    const total = parseInt(countResult.rows[0]?.total) || 0;
    console.log("🔢 TOTAL TICKETS FOUND:", total);

    // GET PAGINATED DATA WITH LIMIT AND OFFSET
    let query = `
      SELECT 
        ticketno,
        requestorname,
        bu,
        storecode,
        storename,
        daterequested,
        status,
        statusdate,
        priorityx,
        supportx as support,
        issuex,
        concernx,
        logs,
        emailx,
        modulex
      FROM tickettbl 
      WHERE LOWER(TRIM(modulex)) = LOWER(TRIM($1))
        AND (
          LOWER(TRIM(emailx)) = LOWER(TRIM($2))
          OR LOWER(TRIM(access1)) = LOWER(TRIM($3))
          OR LOWER(TRIM(access2)) = LOWER(TRIM($3))
          OR LOWER(TRIM(access3)) = LOWER(TRIM($2))
        )
      ORDER BY daterequested DESC
      LIMIT $4 OFFSET $5
    `;

    const values = [
      department,
      email,
      accessx || '',
      parseInt(limit),
      parseInt(offset)
    ];

    console.log("🔍 EXECUTING PAGINATED QUERY:", query);
    console.log("📊 QUERY VALUES:", values);

    const result = await pool.query(query, values);

    console.log(`✅ PAGINATED TICKETS: ${result.rows.length} rows (offset: ${offset}, limit: ${limit})`);

    const tickets = result.rows.map(row => ({
      ticketno: row.ticketno,
      requestorname: row.requestorname,
      bu: row.bu,
      storecode: row.storecode,
      storename: row.storename,
      daterequested: row.daterequested,
      status: row.status,
      statusdate: row.statusdate,
      priorityx: row.priorityx,
      support: row.support,
      issuex: row.issuex,
      concernx: row.concernx
    }));

    const currentOffset = parseInt(offset);
    const currentLimit = parseInt(limit);
    const hasMore = (currentOffset + result.rows.length) < total;

    console.log("📊 PAGINATION INFO:", {
      total,
      currentOffset,
      currentLimit,
      loaded: result.rows.length,
      hasMore,
      nextOffset: currentOffset + currentLimit
    });

    res.json({
      success: true,
      tickets: tickets,
      total: total,
      offset: currentOffset,
      limit: currentLimit,
      hasMore: hasMore,
      count: tickets.length,
      message: `Loaded ${tickets.length} tickets (${currentOffset + 1} to ${currentOffset + tickets.length} of ${total})`
    });
  } catch (err) {
    console.error("❌ Paginated Tickets Fetch Error:", err.message);
    console.error("❌ Error Details:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch paginated tickets: " + err.message
    });
  }
});

// ============= EXISTING ROUTES (KEEP THESE) =============

// TICKET TYPE
router.get("/api/:dept/tickettype", async (req, res) => {
  try {
    const { dept } = req.params;

    const result = await pool.query(
      `SELECT typex 
      FROM tickettypetbl
      WHERE deptx = $1
        AND COALESCE(LOWER(TRIM(writermade)), '') <> 'deleted'
      GROUP BY typex
      ORDER BY typex ASC`,
      [dept]
    );
    res.json({ options: result.rows || [] });
  } catch (err) {
    console.error("Ticket Type Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ISSUE
router.get("/api/:dept/issue", async (req, res) => {
  try {
    const { dept } = req.params;

    const result = await pool.query(
      `SELECT typex 
      FROM issuetbl
      WHERE deptx = $1
        AND COALESCE(LOWER(TRIM(writermade)), '') <> 'deleted'
      GROUP BY typex
      ORDER BY typex ASC`,
      [dept]
    );
    res.json({ options: result.rows || [] });
  } catch (err) {
    console.error("Issue Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// CONCERN
router.get("/api/:dept/concern", async (req, res) => {
  try {
    const { dept } = req.params;
    const { issue } = req.query;

    let query = `
      SELECT descx 
      FROM issuetbl
      WHERE deptx = $1
        AND COALESCE(LOWER(TRIM(writermade)), '') <> 'deleted'
    `;

    const values = [dept];

    if (issue && issue !== '') {
      query += ` AND typex = $2`;
      values.push(issue);
    }

    query += ` GROUP BY descx ORDER BY descx ASC`;

    const result = await pool.query(query, values);
    res.json({ options: result.rows || [] });
  } catch (err) {
    console.error("Concern Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// CONDITION
router.get("/api/:dept/condition", async (req, res) => {
  try {
    const { dept } = req.params;
    const { concern } = req.query;

    let query = `
      SELECT concerntype 
      FROM issuetbl
      WHERE deptx = $1
        AND COALESCE(LOWER(TRIM(writermade)), '') <> 'deleted'
    `;

    const values = [dept];

    if (concern && concern !== '') {
      query += ` AND descx = $2`;
      values.push(concern);
    }

    query += ` GROUP BY concerntype ORDER BY concerntype ASC`;

    const result = await pool.query(query, values);
    res.json({ options: result.rows || [] });
  } catch (err) {
    console.error("Condition Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// SAVE TICKET (to issuetbl)
router.post("/api/:dept/save", async (req, res) => {
  try {
    const { dept } = req.params;
    const {
      requestorname,
      emailx,
      bu,
      storecode,
      storename,
      regionx,
      tickettype,
      issuex,
      concernx,
      conditionissue,
      remarksx
    } = req.body;

    const result = await pool.query(
      `INSERT INTO issuetbl 
       (requestorname, emailx, bu, storecode, storename, regionx, tickettype, typex, descx, concerntype, remarksx, deptx, writermade)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'Insertion')
       RETURNING id`,
      [
        requestorname,
        emailx,
        bu,
        storecode,
        storename,
        regionx,
        tickettype,
        issuex,
        concernx,
        conditionissue,
        remarksx,
        dept
      ]
    );

    const ticketId = result.rows[0].id;

    res.json({
      success: true,
      message: "Ticket saved successfully",
      id: ticketId
    });
  } catch (err) {
    console.error("Save Ticket Error:", err);
    res.status(500).json({ message: "Failed to save ticket: " + err.message });
  }
});

// ============= FIXED: SAVE TICKET (to tickettbl) WITH FILE UPLOAD =============
router.post("/api/:dept/save-ticket", upload.array('attachment', 3), async (req, res) => {
  try {
    const { dept } = req.params;
    
    // IMPORTANT: FormData ay nababasa sa req.body, files nasa req.files
    const {
      storecode,
      tickettype,
      issuex,
      concernx,
      conditionissue,
      logs,
      emailx,
      appx
    } = req.body;

    console.log("📦 REQUEST BODY RECEIVED");
    console.log("📁 FILES RECEIVED:", req.files ? req.files.length : 0);
    console.log("📝 FORM FIELDS:", {
      storecode,
      tickettype,
      issuex,
      concernx,
      conditionissue,
      logs,
      emailx,
      appx,
      dept
    });

    // Validate required fields
    if (!tickettype || !storecode || !issuex || !concernx || !emailx) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: Ticket Type, Store Code, Issue, Concern, and Email are required."
      });
    }

    console.log("💾 INSERTING INTO DATABASE...");
    
    // ✅ FIXED: Use logs as remarksx (table column is remarksx, frontend sends logs)
    // ✅ FIXED: Added bu, regionx, storename columns that the trigger expects
    const result = await pool.query(
      `INSERT INTO tickettbl 
       (storecode, tickettype, issuex, concernx, conditionissue, remarksx, emailx, appx, daterequested, bu, regionx, storename)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), $9, $10, $11)
       RETURNING id`,
      [
        storecode,
        tickettype,
        issuex,
        concernx,
        conditionissue || "",
        logs || "",           // This goes into remarksx column
        emailx,
        appx || dept,
        '',  // bu (empty - trigger will fill)
        '',  // regionx (empty - trigger will fill) 
        ''   // storename (empty - trigger will fill)
      ]
    );

    const ticketId = result.rows[0].id;
    console.log("✅ TICKET SAVED WITH ID:", ticketId);

    // Handle file attachments if any
    if (req.files && req.files.length > 0) {
      console.log('💾 Saving attachments for ticket');
      
      for (const file of req.files) {
        try {
          await pool.query(
            `INSERT INTO attachmenttbl 
             (ticketid, filename, filepath, filesize, mimetype, uploaded_at)
             VALUES ($1, $2, $3, $4, $5, NOW())`,
            [
              ticketId,
              file.originalname,
              file.path,
              file.size,
              file.mimetype
            ]
          );
          console.error('✅ Attachment saved');
        } catch (fileErr) {
          console.error('❌ Error saving attachment:', fileErr.message);
        }
      }
    }

    res.json({
      success: true,
      message: "Ticket saved to tickettbl successfully",
      id: ticketId,
      attachments: req.files ? req.files.length : 0
    });
  } catch (err) {
    console.error("❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌");
    console.error("❌ CRITICAL ERROR IN save-ticket:");
    console.error("❌ Error Message:", err.message);
    console.error("❌ Error Code:", err.code);
    console.error("❌ Error Detail:", err.detail);
    console.error("❌ Error Hint:", err.hint);
    console.error("❌ Error Position:", err.position);
    console.error("❌ Full Error Object:", err);
    console.error("❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌");
    
    // Clean up uploaded files if there was an error
    if (req.files) {
      req.files.forEach(file => {
        try {
          // Security: Validate file path to prevent path traversal
          const uploadDir = path.resolve('uploads/');
          const filePath = path.resolve(file.path);
          
          // Ensure file is within uploads directory
          if (!filePath.startsWith(uploadDir)) {
            console.error('❌ Security: Invalid file path detected');
            return;
          }
          
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log('🧹 Cleaned up file');
          }
        } catch (cleanupErr) {
          console.error('❌ Error cleaning up file:', cleanupErr.message);
        }
      });
    }

    res.status(500).json({
      success: false,
      message: "Backend Error: " + err.message,
      detail: err.detail || "No additional details",
      code: err.code || "UNKNOWN"
    });
  }
});

export default router;