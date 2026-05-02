import express from "express";
import pool from "../utils/database.js";

const router = express.Router();

const ALLOWED_TABLES = [
  "piamaintbl", "piastorecode", "pianumbering", "piasetup",
  "piaavailability", "piainstruct", "piaformula", "piaparticipated"
];

const ALLOWED_DEPTS = ["admin", "it-dev"];

const verifyAdmin = async (req, res, next) => {
  const email = req.headers["x-user-email"] || req.query.email;
  if (!email) {
    return res.status(403).json({ success: false, message: "Access denied: no email provided" });
  }
  try {
    const result = await pool.query(
      `SELECT deptx FROM accesstbl WHERE LOWER(TRIM("EmailAddress")) = LOWER(TRIM($1)) LIMIT 1`,
      [email.trim()]
    );
    if (result.rows.length === 0) {
      return res.status(403).json({ success: false, message: "Access denied: user not found" });
    }
    const deptx = (result.rows[0].deptx || "").toLowerCase().trim();
    if (!ALLOWED_DEPTS.includes(deptx)) {
      return res.status(403).json({ success: false, message: "Access denied: unauthorized department" });
    }
    next();
  } catch (error) {
    return res.status(500).json({ success: false, message: "Auth check failed: " + error.message });
  }
};

router.use(verifyAdmin);

router.get("/count/:table", async (req, res) => {
  const { table } = req.params;
  if (!ALLOWED_TABLES.includes(table)) {
    return res.status(400).json({ success: false, message: "Invalid table" });
  }
  try {
    const result = await pool.query(`SELECT COUNT(*) as count FROM ${table}`);
    res.json({ success: true, count: parseInt(result.rows[0].count) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/:table", async (req, res) => {
  const { table } = req.params;
  if (!ALLOWED_TABLES.includes(table)) {
    return res.status(400).json({ success: false, message: "Invalid table" });
  }
  try {
    const result = await pool.query(`SELECT * FROM ${table} ORDER BY id`);
    res.json({ success: true, rows: result.rows, count: result.rows.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
