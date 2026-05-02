// backend/routes/piacaller.routes.js - REFACTORED (no hardcoded credentials)
import express from "express";
import db from "../utils/database.js"; // Gamit ang centralized database connection

const router = express.Router();

// 🔸 1. GET UNIQUE SHEETNAMES FOR THE LOGGED-IN USER
// Endpoint: GET /api/piacaller/sheets?email=user@example.com
router.get("/sheets", async (req, res) => {
    const userEmail = req.query.email;
    
    if (!userEmail) {
        return res.status(400).json({
            success: false,
            message: "Email parameter is required"
        });
    }

    try {
        const result = await db.query(
            `SELECT DISTINCT sheetname 
             FROM piacolset 
             WHERE useremail = $1 
             ORDER BY sheetname`,
            [userEmail]
        );
        
        const sheets = result.rows.map(row => ({
            value: row.sheetname,
            label: row.sheetname
        }));
        
        res.json({
            success: true,
            email: userEmail,
            sheets: sheets,
            count: sheets.length
        });
        
    } catch (error) {
        console.error("Database error in /sheets:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch sheet names",
            error: error.message
        });
    }
});

// 🔸 2. GET COLUMN CONFIG FOR A SPECIFIC SHEET
// Endpoint: GET /api/piacaller/columns?email=user@example.com&sheetname=Sheet1
router.get("/columns", async (req, res) => {
    const userEmail = req.query.email;
    const sheetName = req.query.sheetname;
    
    if (!userEmail || !sheetName) {
        return res.status(400).json({
            success: false,
            message: "Both email and sheetname parameters are required"
        });
    }

    try {
        const result = await db.query(
            `SELECT sheetcolumn, rowstart, columnname 
             FROM piacolset 
             WHERE useremail = $1 
               AND sheetname = $2
             ORDER BY sheetcolumn`,
            [userEmail, sheetName]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No configuration found for this sheet",
                email: userEmail,
                sheetname: sheetName
            });
        }
        
        // Format the response
        const config = result.rows.map(row => ({
            sheetcolumn: row.sheetcolumn,
            rowstart: row.rowstart,
            columnname: row.columnname
        }));
        
        // Also create a summary string (like "A, C, D, AA, BB")
        const columnLetters = config.map(row => row.sheetcolumn).join(", ");
        
        res.json({
            success: true,
            email: userEmail,
            sheetname: sheetName,
            columnLetters: columnLetters,
            rowstart: config[0].rowstart,
            columns: config,
            count: config.length
        });
        
    } catch (error) {
        console.error("Database error in /columns:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch column configuration",
            error: error.message
        });
    }
});

// 🔸 3. HEALTH CHECK ENDPOINT
router.get("/health", async (req, res) => {
    try {
        await db.query('SELECT 1');
        res.json({
            success: true,
            message: "Database connection is healthy",
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error("Health check failed:", error);
        res.status(500).json({
            success: false,
            message: "Database connection failed",
            error: error.message
        });
    }
});

export default router;