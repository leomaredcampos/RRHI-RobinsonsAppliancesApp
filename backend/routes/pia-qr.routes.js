// backend/routes/pia-qr.routes.js
import express from "express";
import db from "../utils/database.js";

const router = express.Router();

// GET distinct c4000 options from piamaintbl
router.get("/c4000-options", async (req, res) => {
  try {
    const query = `SELECT DISTINCT c4000 FROM piamaintbl WHERE c4000 IS NOT NULL AND c4000 != '' AND statusx = 'active' ORDER BY c4000`;
    const result = await db.query(query);
    res.json({ success: true, options: result.rows.map(r => r.c4000) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET distinct c9 options filtered by c4000
router.get("/c9-options", async (req, res) => {
  try {
    const { storeCode, c4000 } = req.query;
    let query = `SELECT DISTINCT c9 FROM piamaintbl WHERE c9 IS NOT NULL AND c9 != '' AND statusx = 'active'`;
    const params = [];
    if (c4000) {
      const c4000List = c4000.split(",").map(v => v.trim()).filter(Boolean);
      params.push(c4000List);
      query += ` AND c4000 = ANY($${params.length})`;
    }
    query += ` ORDER BY c9`;
    const result = await db.query(query, params);
    res.json({ success: true, options: result.rows.map(r => r.c9) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
