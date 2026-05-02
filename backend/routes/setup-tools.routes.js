import express from "express";
import pool from "../utils/database.js";

const router = express.Router();

const ALLOWED_DEPTS = ["admin", "it-dev"];

const verifyAdmin = async (req, res, next) => {
  const email = req.headers["x-user-email"] || req.query.email;
  if (!email) return res.status(403).json({ success: false, message: "Access denied" });
  try {
    const result = await pool.query(
      `SELECT deptx FROM accesstbl WHERE LOWER(TRIM("EmailAddress")) = LOWER(TRIM($1)) LIMIT 1`,
      [email.trim()]
    );
    if (result.rows.length === 0) return res.status(403).json({ success: false, message: "User not found" });
    const deptx = (result.rows[0].deptx || "").toLowerCase().trim();
    if (!ALLOWED_DEPTS.includes(deptx)) return res.status(403).json({ success: false, message: "Access denied" });
    next();
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

router.use(verifyAdmin);

// 1. New Promo Type — INSERT (setupx.csv)
router.post("/newpromo", async (req, res) => {
  const { rows, writerEmail } = req.body;
  if (!rows || !Array.isArray(rows)) return res.status(400).json({ success: false, message: "No rows" });

  let success = 0, skipped = 0;
  for (const row of rows) {
    const { sheetname, promotype, rownumber, rowstart, categoryx, useremail } = row;
    try {
      const dup = await pool.query(
        `SELECT id FROM piasetup WHERE sheetname = $1 AND promotype = $2 AND rowwithnumber = $3 AND rowstart = $4 AND categoryx = $5 AND useremail = $6 LIMIT 1`,
        [sheetname, promotype, rownumber, rowstart, categoryx, useremail]
      );
      if (dup.rows.length > 0) { skipped++; continue; }
      await pool.query(
        `INSERT INTO piasetup (sheetname, promotype, rowwithnumber, rowstart, categoryx, useremail, writeremail, writemade, datemade) VALUES ($1,$2,$3,$4,$5,$6,$7,'Inserted',NOW())`,
        [sheetname, promotype, rownumber, rowstart, categoryx, useremail, writerEmail]
      );
      success++;
    } catch { skipped++; }
  }
  res.json({ success: true, message: `Inserted ${success}, Skipped ${skipped}`, summary: { processed: rows.length, success, skipped } });
});

// 2. Change Sheetname — UPDATE (setup3.csv)
router.post("/sheetname", async (req, res) => {
  const { rows, writerEmail } = req.body;
  if (!rows || !Array.isArray(rows)) return res.status(400).json({ success: false, message: "No rows" });

  let success = 0, skipped = 0;
  for (const row of rows) {
    const { useremail, oldsheetname, rowwithno, rowstart, promotype, category, newsheetname } = row;
    try {
      const result = await pool.query(
        `UPDATE piasetup SET sheetname = $1, writeremail = $8, writemade = 'Updated', datemade = NOW() WHERE useremail = $2 AND sheetname = $3 AND rowwithnumber = $4 AND rowstart = $5 AND promotype = $6 AND categoryx = $7`,
        [newsheetname, useremail, oldsheetname, rowwithno, rowstart, promotype, category, writerEmail]
      );
      if (result.rowCount > 0) success++; else skipped++;
    } catch { skipped++; }
  }
  res.json({ success: true, message: `Updated ${success}, Skipped ${skipped}`, summary: { processed: rows.length, success, skipped } });
});

// 3. Update User Email — UPDATE (setup2.csv)
router.post("/useremail", async (req, res) => {
  const { rows, writerEmail } = req.body;
  if (!rows || !Array.isArray(rows)) return res.status(400).json({ success: false, message: "No rows" });

  let success = 0, skipped = 0;
  for (const row of rows) {
    const { useremail, sheetname, rowwithno, rowstart, promotype, category, newusermail } = row;
    try {
      const result = await pool.query(
        `UPDATE piasetup SET useremail = $1, writeremail = $8, writemade = 'Updated', datemade = NOW() WHERE useremail = $2 AND sheetname = $3 AND rowwithnumber = $4 AND rowstart = $5 AND promotype = $6 AND categoryx = $7`,
        [newusermail, useremail, sheetname, rowwithno, rowstart, promotype, category, writerEmail]
      );
      if (result.rowCount > 0) success++; else skipped++;
    } catch { skipped++; }
  }
  res.json({ success: true, message: `Updated ${success}, Skipped ${skipped}`, summary: { processed: rows.length, success, skipped } });
});

export default router;
