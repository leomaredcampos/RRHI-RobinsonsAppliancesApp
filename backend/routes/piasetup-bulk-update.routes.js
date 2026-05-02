// backend/routes/piasetup-bulk-update.routes.js - SIMPLIFIED
import express from "express";
import pkg from 'pg';

const { Pool } = pkg;

const router = express.Router();

const pool = new Pool({
    user: process.env.DB_USER || 'users',
    password: process.env.DB_PASSWORD || 'password@01',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'radb',
});

// ========== 1. GET PIASETUP RECORDS ==========
router.get("/", async (req, res) => {
    try {
        const query = `
            SELECT * 
            FROM piasetup 
            WHERE (writemade != 'deleted' OR writemade IS NULL)
            ORDER BY id DESC
        `;
        
        const result = await pool.query(query);
        res.json(result.rows);
        
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ error: error.message });
    }
});

// ========== 2. BULK UPDATE PROMOTYPE ==========
router.put("/bulk-update", async (req, res) => {
    try {
        const { ids, promotype } = req.body;
        
        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return res.status(400).json({ error: "Select records to update" });
        }
        
        if (!promotype || typeof promotype !== 'string') {
            return res.status(400).json({ error: "Enter promotype" });
        }
        
        if (promotype.trim() === "") {
            return res.status(400).json({ error: "Enter promotype" });
        }
        
        // Simple UPDATE query
        const query = `
            UPDATE piasetup 
            SET promotype = $1, 
                writemade = 'updated',
                datemade = NOW()
            WHERE id = ANY($2::int[])
              AND (writemade != 'deleted' OR writemade IS NULL)
            RETURNING id
        `;
        
        const result = await pool.query(query, [promotype.trim(), ids]);
        
        res.json({
            success: true,
            updated: result.rowCount,
            message: `Updated ${result.rowCount} record(s)`
        });
        
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ error: error.message });
    }
});

export default router;