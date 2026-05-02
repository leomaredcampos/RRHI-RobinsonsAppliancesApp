// ========== backend/routes/piamobile.routes.js ==========
// MAIN PIA MOBILE ROUTER - COMBINES ALL SPLIT FILES
// This file imports and combines all piamobile route files

import express from "express";
import pkg from 'pg';
const { Pool } = pkg;
import db from "../utils/database.js";

// Import all route modules
import userRoutes from "./piamobile/piamobile.user.js";
import productRoutes from "./piamobile/piamobile.product.js";
import mopsRoutes from "./piamobile/piamobile.mops.main.js"; // may endpoint na
import computeRoutes from "./piamobile/piamobile.compute.js";
import c238Routes from "./piamobile/piamobile.c238.js";
import c215Routes from "./piamobile/piamobile.c215.js";

const router = express.Router();
const pool = db;

// Attach all routes
router.use("/", userRoutes);        // GET /get-user-info
router.use("/", productRoutes);      // POST /get-product-by-sku, GET /get-sku-list
router.use("/", mopsRoutes);         // POST /get-available-mops (from mops.main)
router.use("/", computeRoutes);       // POST /get-computation, etc.
router.use("/", c238Routes);         // GET /get-c238-options
router.use("/", c215Routes);          // GET /get-c215-options, POST /get-c215-details, etc.

// Test and health endpoints
router.get("/test", (req, res) => {
    res.json({
        success: true,
        message: "PIA Mobile Backend - SPLIT VERSION ✅",
        timestamp: new Date().toISOString()
    });
});

router.get("/health", async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ success: true, message: "Healthy", database: "connected" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Database failed" });
    }
});

export default router;