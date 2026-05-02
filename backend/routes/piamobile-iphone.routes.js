// backend/routes/piamobile-iphone.routes.js - IPHONE PROMO MEMO ONLY! 📱
// SIMPLIFIED - RAW DATA LANG! Walang computation!
import express from "express";
import db from "../utils/database.js";

const router = express.Router();

const pool = db;

// ========== HELPER FUNCTIONS ==========
const cleanNumber = (val) => {
    if (!val || val === null || val === '') return 0;
    if (val === '-' || val === '—' || val === '–') return 0;
    const cleaned = String(val).replace(/[₱,]/g, '').trim();
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
};

// ========== API ENDPOINTS ==========

// 1️⃣ GET PRODUCT BY SKU - IPHONE PROMO ONLY
router.post("/get-product-by-sku", async (req, res) => {
    try {
        let { sku } = req.body;
        if (sku && typeof sku !== 'string') {
            return res.status(400).json({ success: false, message: 'Invalid SKU parameter' });
        }
        sku = typeof sku === 'string' ? sku.trim() : '';
        
        console.log("📱 IPHONE PROMO - GET PRODUCT - SKU:", sku);
        console.log("==========================================");

        if (!sku || sku === "") {
            return res.json({
                success: false,
                found: false,
                message: "Please enter SKU",
                data: null
            });
        }

        // Kunin lang ang product details - NO COMPUTATION!
        const productQuery = `
            SELECT 
                c9 as sku,
                c10 as description,
                c11 as brand,
                c13 as srp,              // ✅ ORIGINAL SRP LANG - WALANG BAWAS!
                c202 as item_discount,    // ✅ Item discount (kung mayroon)
                c203 as extended_discount, // ✅ Extended discount (kung mayroon)
                freedisplay,
                sheetname,
                promotype,
                promox,
                startdate,
                enddate
            FROM piamaintbl 
            WHERE c9 = $1 
                AND sheetname = 'IPHONE PROMO MEMO'
                AND promotype = 'Regular - PL'
                AND DATE(startdate) <= CURRENT_DATE
                AND DATE(enddate) >= CURRENT_DATE
            ORDER BY CAST(promox AS DECIMAL) DESC
            LIMIT 1
        `;

        const productResult = await pool.query(productQuery, [sku]);
        
        if (productResult.rows.length === 0) {
            return res.json({
                success: true,
                found: false,
                message: "No active iPhone promo for this SKU",
                data: null
            });
        }

        const row = productResult.rows[0];
        
        // I-convert sa numbers para safe
        const rawData = {
            sku: row.sku,
            description: row.description || '',
            brand: row.brand || '',
            srp: cleanNumber(row.srp),           // ✅ PURE c13 - walang bawas!
            item_discount: cleanNumber(row.item_discount),
            extended_discount: cleanNumber(row.extended_discount),
            freedisplay: row.freedisplay || '',
            sheetname: row.sheetname,
            promotype: row.promotype,
            promox: row.promox,
            startdate: row.startdate,
            enddate: row.enddate
        };

        console.log("📊 RAW DATA FROM DATABASE:");
        console.log(`   ├─ SKU: ${rawData.sku}`);
        console.log(`   ├─ Description: ${rawData.description}`);
        console.log(`   ├─ SRP (c13): ₱${rawData.srp}`);           // ✅ PURE c13
        console.log(`   ├─ Item Discount (c202): ₱${rawData.item_discount}`);
        console.log(`   ├─ Extended Discount (c203): ₱${rawData.extended_discount}`);
        console.log(`   └─ Sheetname: ${rawData.sheetname}`);
        console.log("==========================================\n");

        return res.json({
            success: true,
            found: true,
            message: "iPhone promo data found",
            data: rawData   // ✅ RAW DATA LANG - walang computation!
        });

    } catch (error) {
        console.error("❌ ERROR in get-product-by-sku:", error);
        return res.status(500).json({
            success: false,
            message: "Server error: " + error.message,
            data: null
        });
    }
});

// 2️⃣ CHECK IPHONE PROMO STATUS
router.post("/check-promo", async (req, res) => {
    try {
        let { sku } = req.body;
        if (sku && typeof sku !== 'string') {
            return res.status(400).json({ success: false, message: 'Invalid SKU parameter' });
        }
        sku = typeof sku === 'string' ? sku.trim() : '';
        
        const query = `
            SELECT 
                c9 as sku,
                c13 as srp,
                c202,
                c203,
                sheetname,
                promotype,
                startdate,
                enddate
            FROM piamaintbl 
            WHERE c9 = $1 
                AND sheetname = 'IPHONE PROMO MEMO'
                AND promotype = 'Regular - PL'
            ORDER BY CAST(promox AS DECIMAL) DESC
            LIMIT 1
        `;

        const result = await pool.query(query, [sku]);
        
        if (result.rows.length === 0) {
            return res.json({
                success: true,
                hasPromo: false,
                message: "No iPhone promo found"
            });
        }

        const row = result.rows[0];
        const today = new Date();
        const start = new Date(row.startdate);
        const end = new Date(row.enddate);
        
        const isActive = today >= start && today <= end;

        return res.json({
            success: true,
            hasPromo: true,
            isActive: isActive,
            data: {
                sku: row.sku,
                srp: cleanNumber(row.srp),        // ✅ PURE c13
                c202: cleanNumber(row.c202),
                c203: cleanNumber(row.c203),
                sheetname: row.sheetname,
                promotype: row.promotype,
                startdate: row.startdate,
                enddate: row.enddate
            }
        });

    } catch (error) {
        console.error("❌ ERROR in check-promo:", error);
        return res.status(500).json({
            success: false,
            message: "Server error: " + error.message
        });
    }
});

// 3️⃣ GET RAW DATA ONLY - FOR DEBUGGING
router.post("/get-raw-data", async (req, res) => {
    try {
        let { sku } = req.body;
        if (sku && typeof sku !== 'string') {
            return res.status(400).json({ success: false, message: 'Invalid SKU parameter' });
        }
        sku = typeof sku === 'string' ? sku.trim() : '';
        
        const query = `
            SELECT 
                c9,
                c10,
                c11,
                c13,
                c202,
                c203,
                c204,
                c205,
                c206,
                c207,
                c214,
                c224,
                c225,
                c226,
                c227,
                c228,
                c229,
                c230,
                c231,
                c232,
                c233,
                c234,
                c235,
                c236,
                c247,
                c248,
                c249,
                c250,
                c251,
                c260,
                c261,
                c262,
                c263,
                sheetname,
                promotype,
                promox,
                startdate,
                enddate,
                freedisplay
            FROM piamaintbl 
            WHERE c9 = $1 
                AND sheetname = 'IPHONE PROMO MEMO'
                AND promotype = 'Regular - PL'
            ORDER BY CAST(promox AS DECIMAL) DESC
            LIMIT 1
        `;

        const result = await pool.query(query, [sku]);
        
        if (result.rows.length === 0) {
            return res.json({
                success: true,
                found: false,
                message: "No iPhone promo data found"
            });
        }

        // I-clean lahat ng numbers pero wag i-compute
        const rawRow = result.rows[0];
        const cleanedData = {};
        
        for (let [key, value] of Object.entries(rawRow)) {
            if (key.startsWith('c') && !isNaN(key.substring(1))) {
                cleanedData[key] = cleanNumber(value);
            } else {
                cleanedData[key] = value;
            }
        }

        console.log("📊 RAW DATA (ALL COLUMNS):");
        console.log(cleanedData);
        console.log("==========================================");

        return res.json({
            success: true,
            found: true,
            data: cleanedData  // ✅ LAHAT NG COLUMNS - RAW NUMBERS!
        });

    } catch (error) {
        console.error("❌ ERROR in get-raw-data:", error);
        return res.status(500).json({
            success: false,
            message: "Server error: " + error.message
        });
    }
});

// ✅ TEST ENDPOINT
router.get("/test", (req, res) => {
    res.json({
        success: true,
        message: "📱 iPhone Promo Backend - RAW DATA ONLY!",
        timestamp: new Date().toISOString(),
        features: {
            srp: "✅ PURE c13 LANG - walang bawas!",
            data: "✅ RAW DATA LANG - walang computation!",
            columns: "✅ c202 (item), c203 (extended) - original values!"
        }
    });
});

// ✅ HEALTH CHECK
router.get("/health", async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ 
            success: true, 
            message: "iPhone Promo backend healthy", 
            database: "connected" 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: "Database failed" 
        });
    }
});

export default router;