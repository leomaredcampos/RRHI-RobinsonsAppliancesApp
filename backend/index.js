// backend/index.js - COMPLETE FIXED VERSION WITH CORS FOR ALL PCs
// PLUS ADDED IPHONE PROMO BACKEND! 📱
// PLUS ADDED PIA AVAILABILITY BACKEND! ✅
// PLUS ADDED PIA PARTICIPATED BACKEND! ✅
// PLUS ADDED PIA INSTRUCT & FORMULA BACKEND! ✅ (NEW)
// PLUS ADDED KICK APP BACKEND! 👢 (NEW)
import "dotenv/config.js";
import https from "https";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import group01Routes from "./routes-group-01.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
import group02Routes from "./routes-group-02.js";
import group03Routes from "./routes-group-03.js";

// IMPORT ROUTES - ALL IN ROUTES FOLDER
import piaCopyRoutes from "./routes/pia-copy.routes.js";
import piaFiltersRoutes from "./routes/pia-filters.routes.js";
import piaTransactionsRoutes from "./routes/pia-transactions.routes.js";
import piaExtractRoutes from "./routes/pia-extract.routes.js";
import pcViewRoutes from "./routes/pc-view.routes.js";
import piacallerRoutes from "./routes/piacaller.routes.js";
import piaQrRoutes from "./routes/pia-qr.routes.js";
import piamobileRoutes from "./routes/piamobile.routes.js";
import piaRoutes from "./routes/pia.routes.js";

// DAGDAG: Import PC View Print Routes
import pcViewPrintRoutes from "./routes/pc-view-print.js";

// DAGDAG: Import Registration Routes
import registrationRoutes from "./routes/registration.routes.js";

// DAGDAG: Import PIA PROMOTYPE ROUTES (NEW)
import piaPromotypeRoutes from "./routes/pia-promotype.routes.js";

// DAGDAG: Import PIA SETUP BULK UPDATE ROUTES
import piaSetupBulkRoutes from "./routes/piasetup-bulk-update.routes.js";

// DAGDAG: Import PIA RULES ROUTES (NEW FOR RULES PAGE)
import piaRulesRoutes from "./routes/piarules.routes.js";

// DAGDAG: Import Priority Left Panel Backend (NEW) - CORRECTED FILE NAME
import priorityLeftRoutes from "./routes/priority-left-panel.js";

// 📱📱📱 DAGDAG: Import IPHONE PROMO BACKEND (NEW) 📱📱📱
import iphonePromoRoutes from "./routes/piamobile-iphone.routes.js";

// 🔐 DAGDAG: Import Microsoft Entra ID Routes
import entraIdRoutes from "./routes/entraId.routes.js";

// 🔐 DAGDAG: Import TOTP 2FA Routes
import totpRoutes from "./routes/totp.routes.js";

// 👤 DAGDAG: Import User Routes (group-list, userinfo, etc.)
import userRoutes from "./routes/user.routes.js";

// ✅✅✅ DAGDAG: Import PIA AVAILABILITY ROUTES (NEW) ✅✅✅
import piaAvailabilityRoutes from "./routes/piaoperationavailability/piaavailability.routes.js";

// ✅✅✅ DAGDAG: Import PIA PARTICIPATED ROUTES (NEW) ✅✅✅
import piaParticipatedRoutes from "./routes/piaoperationparticipated/piaparticipated.routes.js";

// ✅✅✅ DAGDAG: Import PIA INSTRUCT ROUTES (NEW) ✅✅✅
import piaInstructRoutes from "./routes/piaformulainstruct/piainstruct.routes.js";

// ✅✅✅ DAGDAG: Import PIA FORMULA ROUTES (NEW) ✅✅✅
import piaFormulaRoutes from "./routes/piaformulainstruct/piaformula.routes.js";

// 👢👢👢 DAGDAG: Import KICK APP ROUTES (NEW) 👢👢👢
import kickAppRoutes from "./routes/kickappbackend/kickapp.routes.js";   // <-- NEW

// 📋📋📋 DAGDAG: Import PIA VIEW UPLOADED ROUTES (NEW) 📋📋📋
import piaViewUploadedRoutes from "./routes/pia-view-uploaded.routes.js";

// 🛠️🛠️🛠️ DAGDAG: Import DEVELOPER ROUTES (NEW) 🛠️🛠️🛠️
import developerRoutes from "./routes/developer.routes.js";

import adminDownloadRoutes from "./routes/admin-download.routes.js";
import setupToolsRoutes from "./routes/setup-tools.routes.js";
import dbPool from "./utils/database.js";

// 🗑️🗑️🗑️ DAGDAG: Import PROMO DELETE ROUTES (NEW) 🗑️🗑️🗑️
import promoDeleteRoutes from "./routes/promo-delete.routes.js";

// 📦📦📦 DAGDAG: Import VENDOR ROUTES (NEW) 📦📦📦
import vendorRoutes from "./routes/vendor.routes.js";

// 📊📊📊 DAGDAG: Import PO EXCEL UPLOAD ROUTES (NEW) 📊📊📊
import poExcelUploadRoutes from "./routes/po-excel-upload.routes.js";

// 📊📊📊 DAGDAG: Import PO SIMPLE SAVE ROUTES (NEW) 📊📊📊
import poSimpleSaveRoutes from "./routes/po-simple-save.routes.js";

// 📊📊📊 DAGDAG: Import PO EXTRACT ROUTES (NEW) 📊📊📊
import poExtractRoutes from "./routes/po-extract.routes.js";

// 🏭🏭🏭 DAGDAG: Import DC ALLOWANCE ROUTES (NEW) 🏭🏭🏭
import dcAllowanceRoutes from "./routes/dcallowance.routes.js";

// 🏭🏭🏭 DAGDAG: Import DC SCHEDULE ROUTES (NEW) 🏭🏭🏭
import dcScheduleRoutes from "./routes/dc-schedule.routes.js";

// 🏭🏭🏭 DAGDAG: Import DC DASHBOARD ROUTES (NEW) 🏭🏭🏭
import dcDashboardRoutes from "./routes/dc-dashboard.routes.js";

const app = express();
const PORT = process.env.PORT || 3001;
const HOST = "0.0.0.0";

// Increase timeout for large file uploads
app.use((req, res, next) => {
  req.setTimeout(2700000); // 45 minutes
  res.setTimeout(2700000); // 45 minutes
  next();
});

// Disable X-Powered-By header for security
app.disable('x-powered-by');

// ✅✅✅ FIXED CORS - ALLOW ALL ORIGINS FOR ALL PCs ✅✅✅
app.use(cors({
  origin: '*',  // ALLOW ALL ORIGINS (ALL PCs CAN ACCESS)
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'x-writer-email', 'x-user-email', 'X-Writer-Email', 'X-User-Email', 'email', 'Authorization', 'Origin', 'X-Requested-With', 'Accept']
}));

// Body parser
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`📥 ${req.method} ${req.originalUrl}`);
  next();
});

// Favicon handler
app.get('/favicon.ico', (req, res) => {
  res.status(204).end();
});

// ========== REORDER ROUTES ==========

// ROOT ENDPOINT
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "🚀 RRHI Backend API",
    version: "1.0.0",
    status: "running"
  });
});

// 📋📋📋 PIA VIEW UPLOADED - DIRECT ROUTE (PINAKA-TAAS!) 📋📋📋


app.get("/api/pia-uploaded/test", (req, res) => {
  console.log('✅ TEST endpoint hit!');
  res.json({ success: true, message: "📋 PIA VIEW UPLOADED WORKING!" });
});

app.get("/api/pia-uploaded/get-uploaded", async (req, res) => {
  console.log('[PIA-UPLOADED] GET /api/pia-uploaded/get-uploaded');
  try {
    const { email, startDate, endDate, promoNo, promoType, storeCode, sku, writemade } = req.query;
    if (!email || typeof email !== 'string' || email.trim() === '') {
      return res.status(400).json({ success: false, message: 'Email required' });
    }
    
    let query = `
      SELECT DISTINCT
        p.promono,
        p.promotype,
        p.sheetname,
        p.c9,
        TO_CHAR(p.startdate, 'YYYY-MM-DD') as startdate,
        TO_CHAR(p.enddate, 'YYYY-MM-DD') as enddate,
        s.storecode,
        p.writemade,
        p.datemade,
        TO_CHAR(p.datemade, 'YYYY-MM-DD HH24:MI:SS') as uploaddate
      FROM piamaintbl p
      JOIN piastorecode s
        ON s.promono::text = p.promono::text
       AND s.promotype::text = p.promotype::text
       AND s.sheetname = p.sheetname
      WHERE LOWER(TRIM(p.writeremail)) = LOWER(TRIM($1))
    `;
    
    const params = [email.trim()];
    let paramIndex = 2;
    
    if (startDate && typeof startDate === 'string' && startDate.trim()) {
      query += ` AND p.startdate >= $${paramIndex}`;
      params.push(startDate.trim());
      paramIndex++;
    }
    if (endDate && typeof endDate === 'string' && endDate.trim()) {
      query += ` AND p.enddate <= $${paramIndex}`;
      params.push(endDate.trim());
      paramIndex++;
    }
    if (promoNo && typeof promoNo === 'string' && promoNo.trim()) {
      query += ` AND p.promono::text ILIKE $${paramIndex}`;
      params.push(`%${promoNo.trim()}%`);
      paramIndex++;
    }
    if (promoType && typeof promoType === 'string' && promoType.trim()) {
      query += ` AND p.promotype ILIKE $${paramIndex}`;
      params.push(`%${promoType.trim()}%`);
      paramIndex++;
    }
    if (storeCode && typeof storeCode === 'string' && storeCode.trim()) {
      query += ` AND s.storecode ILIKE $${paramIndex}`;
      params.push(`%${storeCode.trim()}%`);
      paramIndex++;
    }
    if (sku && typeof sku === 'string' && sku.trim()) {
      query += ` AND p.c9 ILIKE $${paramIndex}`;
      params.push(`%${sku.trim()}%`);
      paramIndex++;
    }
    if (writemade && typeof writemade === 'string' && writemade.trim()) {
      query += ` AND p.writemade = $${paramIndex}`;
      params.push(writemade.trim());
      paramIndex++;
    }
    
    query += ` ORDER BY p.datemade DESC LIMIT 500`;
    
    const result = await dbPool.query(query, params);
    console.log(`[PIA-UPLOADED] Found ${result.rows.length} records`);
    
    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    console.error('[PIA-UPLOADED] Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});



// REGISTRATION ROUTES FIRST
app.use("/api/registration", registrationRoutes);


// PIA PROMOTYPE ROUTES (NEW) - PARA SA COMBO BOX
app.use("/api/pia-promotype", piaPromotypeRoutes);

// PIA SETUP BULK UPDATE ROUTES (NEW) - PARA SA BULK UPDATE NG PROMOTYPE
app.use("/api/piasetup-bulk", piaSetupBulkRoutes);

// PIA RULES ROUTES (NEW) - PARA SA RULES PAGE
app.use("/api/piarules", piaRulesRoutes);

// PIA LEFT PANEL PRIORITY ROUTES (NEW) - PARA SA LEFT LOWER PANEL
app.use("/api/priority-left", priorityLeftRoutes);

// 📱📱📱 IPHONE PROMO ROUTES (NEW) - SEPARATE BACKEND! 📱📱📱
app.use("/api/piamobile-iphone", iphonePromoRoutes);

// ✅✅✅ PIA AVAILABILITY ROUTES (NEW) - PARA SA AVAILABILITY FEATURE ✅✅✅
app.use("/api/pia-availability", piaAvailabilityRoutes);

// ✅✅✅ PIA PARTICIPATED ROUTES (NEW) - PARA SA PARTICIPATED FEATURE ✅✅✅
app.use("/api/pia-participated", piaParticipatedRoutes);

// ✅✅✅ PIA INSTRUCT ROUTES (NEW) - PARA SA INSTRUCT FEATURE ✅✅✅
app.use("/api/pia-instruct", piaInstructRoutes);

// ✅✅✅ PIA FORMULA ROUTES (NEW) - PARA SA FORMULA FEATURE ✅✅✅
app.use("/api/pia-formula", piaFormulaRoutes);

// 🔐 MICROSOFT ENTRA ID ROUTES - DISABLED (missing credentials)
// app.use("/auth", entraIdRoutes);

// 🔐 TOTP 2FA ROUTES
app.use("/api/totp", totpRoutes);

// 👤 USER ROUTES (group-list, userinfo, etc.) - routes already have /api/ prefix
app.use("/", userRoutes);

// 👢👢👢 KICK APP ROUTES (NEW) 👢👢👢
app.use("/api/kickapp", kickAppRoutes);

// 🗑️🗑️🗑️ PROMO DELETE ROUTES (NEW) 🗑️🗑️🗑️
app.use("/api/promo-delete", promoDeleteRoutes);

// 📦📦📦 VENDOR ROUTES (NEW) 📦📦📦
app.use("/api/vendors", vendorRoutes);

// 📊📊📊 PO EXCEL UPLOAD ROUTES (NEW) 📊📊📊
app.use("/api", poExcelUploadRoutes);

// 📊📊📊 PO SIMPLE SAVE ROUTES (NEW) 📊📊📊
app.use("/api", poSimpleSaveRoutes);

// 📊📊📊 PO EXTRACT ROUTES (NEW) 📊📊📊
app.use("/api", poExtractRoutes);

// 🏭🏭🏭 DC ALLOWANCE ROUTES (NEW) 🏭🏭🏭
app.use("/api/dcallowance", dcAllowanceRoutes);

// 🏭🏭🏭 DC SCHEDULE ROUTES (NEW) 🏭🏭🏭
app.use("/api/dc-schedules", dcScheduleRoutes);

// 🏭🏭🏭 DC DASHBOARD ROUTES (NEW) 🏭🏭🏭
app.use("/api/dc-dashboard-stats", dcDashboardRoutes);

// 🛠️🛠️🛠️ DEVELOPER ROUTES (NEW) - SQL QUERY TOOL 🛠️🛠️🛠️
app.use("/api/developer", developerRoutes);

// 🔒 ADMIN DOWNLOAD ROUTES
app.use("/api/admin-download", adminDownloadRoutes);

// ⚙️ SETUP TOOLS ROUTES
app.use("/api/setup-tools", setupToolsRoutes);

// PIANUMBERING ROUTES
app.use("/api/pia", piaRoutes);

// PIA COPY ROUTES
app.use("/api/pia-copy", piaCopyRoutes);

// PIA MOBILE ROUTES
app.use("/api/piamobile", piamobileRoutes);

// OTHER ROUTES
app.use("/api/pia-filters", piaFiltersRoutes);
app.use("/api/pia-transactions", piaTransactionsRoutes);
app.use("/api/pc-view", pcViewRoutes);

// PC VIEW PRINT ROUTES
app.use("/api/pc-view/print", pcViewPrintRoutes);

app.use("/api/piacaller", piacallerRoutes);
app.use("/api/pia-qr", piaQrRoutes);
app.use("/api/pia-extract", piaExtractRoutes);

// GROUP ROUTES LAST
group01Routes.forEach(route => {
  app.use("/", route);
});

group02Routes.forEach(route => {
  app.use("/api/pia-legacy", route);
});

group03Routes.forEach(route => {
  app.use("/api/pia-copy-sheet", route);
});

// ========== TEST ENDPOINTS ==========

// TEST CORS ENDPOINT
app.get("/api/cors-test", (req, res) => {
  res.json({
    success: true,
    message: "✅ CORS IS WORKING! All PCs can access this API!",
    timestamp: new Date().toISOString(),
    clientIP: req.ip,
    clientOrigin: req.headers.origin,
    corsStatus: "ENABLED FOR ALL ORIGINS (*)"
  });
});

// 📱📱📱 TEST FOR IPHONE PROMO BACKEND 📱📱📱
app.get("/api/piamobile-iphone/test", (req, res) => {
  res.json({
    success: true,
    message: "📱 IPHONE PROMO BACKEND is working! RAW DATA ONLY!",
    timestamp: new Date().toISOString(),
    features: {
      srp: "✅ PURE c13 LANG - walang bawas!",
      data: "✅ RAW DATA LANG - walang computation!",
      columns: "✅ c202 (item), c203 (extended) - original values!"
    },
    endpoints: [
      "POST /api/piamobile-iphone/get-product-by-sku - Get iPhone promo product (raw data only)",
      "POST /api/piamobile-iphone/check-promo - Check if SKU has active iPhone promo",
      "POST /api/piamobile-iphone/get-raw-data - Get ALL raw columns (for debugging)",
      "GET /api/piamobile-iphone/test - Test endpoint",
      "GET /api/piamobile-iphone/health - Health check"
    ]
  });
});

// TEST FOR PIA LEFT PANEL PRIORITY (NEW)
app.get("/api/priority-left/test", (req, res) => {
  res.json({
    success: true,
    message: "PIA LEFT PANEL PRIORITY API is working! ✅",
    timestamp: new Date().toISOString(),
    endpoints: [
      "GET /api/priority-left/left-panel-priority - Get Priority for left panel (simple grouped)"
    ]
  });
});

// TEST FOR PIA RULES (NEW)
app.get("/api/piarules/test", (req, res) => {
  res.json({
    success: true,
    message: "PIA RULES API is working! ✅",
    timestamp: new Date().toISOString(),
    endpoints: [
      "GET /api/piarules/promotype-groups - Get promotype groups from PIASETUP table",
      "GET /api/piarules/active-showx - Get active showx from PIACONTROL table",
      "GET /api/piarules/test - Test endpoint"
    ]
  });
});

// TEST FOR PIA-SETUP-BULK (NEW)
app.get("/api/piasetup-bulk/test", (req, res) => {
  res.json({
    success: true,
    message: "PIA SETUP BULK UPDATE API is working! ✅",
    timestamp: new Date().toISOString(),
    endpoints: [
      "GET /api/piasetup-bulk/ - Get all active piasetup records",
      "PUT /api/piasetup-bulk/bulk-update - Bulk update promotype",
      "GET /api/piasetup-bulk/test - Test endpoint"
    ]
  });
});

// TEST FOR PIA-PROMOTYPE (NEW)
app.get("/api/pia-promotype/test", (req, res) => {
  res.json({
    success: true,
    message: "PIA-PROMOTYPE API is working! ✅",
    timestamp: new Date().toISOString(),
    endpoints: [
      "GET /api/pia-promotype/promotype-options?email=EMAIL - Get promotype options from PIASETUP table",
      "GET /api/pia-promotype/sheets-with-config?email=EMAIL&promotype=PROMOTYPE - Get sheets with config",
      "GET /api/pia-promotype/test - Test endpoint"
    ]
  });
});

// TEST FOR PIA REGISTRATION (PIAREG)
app.get("/api/piareg/test", (req, res) => {
  res.json({
    success: true,
    message: "PIA REGISTRATION API is working! ✅",
    timestamp: new Date().toISOString(),
    endpoints: [
      "POST /api/piareg/register-user - Register new user",
      "POST /api/piareg/update-user-permissions - Update existing user",
      "GET /api/piareg/check-email?email=EMAIL - Check email status",
      "GET /api/piareg/store-options - Get store options"
    ]
  });
});

// 📦📦📦 TEST FOR VENDOR MANAGEMENT (NEW) 📦📦📦
app.get("/api/vendors/test", (req, res) => {
  res.json({
    success: true,
    message: "VENDOR MANAGEMENT API is working! ✅",
    timestamp: new Date().toISOString(),
    endpoints: [
      "GET /api/vendors - Get all vendors",
      "GET /api/vendors/check/:userAccount - Check if user account exists",
      "POST /api/vendors - Add new vendor",
      "PUT /api/vendors/:userAccount - Update vendor",
      "DELETE /api/vendors/:userAccount - Delete vendor (soft delete)"
    ]
  });
});

// TEST FOR REGISTRATION
app.get("/api/registration/test", (req, res) => {
  res.json({
    success: true,
    message: "REGISTRATION API is working! ✅",
    timestamp: new Date().toISOString(),
    endpoints: [
      "GET /api/registration/check-email?email=EMAIL",
      "GET /api/registration/store-options",
      "GET /api/registration/app-options", 
      "GET /api/registration/user-details?email=EMAIL",
      "POST /api/registration/register-user",
      "POST /api/registration/update-user-permissions",
      "GET /api/registration/registration-history"
    ]
  });
});

// ✅✅✅ TEST FOR PIA AVAILABILITY (NEW) ✅✅✅
app.get("/api/pia-availability/test", (req, res) => {
  res.json({
    success: true,
    message: "PIA AVAILABILITY API is working! ✅",
    timestamp: new Date().toISOString(),
    endpoints: [
      "GET /api/pia-availability - Get all availability records",
      "GET /api/pia-availability/:id - Get record by ID",
      "POST /api/pia-availability - Create new record (Insertion)",
      "PUT /api/pia-availability/:id - Update record (Update)",
      "DELETE /api/pia-availability - Soft delete multiple records (deleted)",
      "GET /api/pia-availability/test - Test endpoint"
    ]
  });
});

// ✅✅✅ TEST FOR PIA PARTICIPATED (NEW) ✅✅✅
app.get("/api/pia-participated/test", (req, res) => {
  res.json({
    success: true,
    message: "PIA PARTICIPATED API is working! ✅",
    timestamp: new Date().toISOString(),
    endpoints: [
      "GET /api/pia-participated - Get all participated records",
      "GET /api/pia-participated/:id - Get record by ID",
      "POST /api/pia-participated - Create new record (Insertion)",
      "PUT /api/pia-participated/:id - Update record (Update)",
      "DELETE /api/pia-participated - Soft delete multiple records (deleted)",
      "GET /api/pia-participated/test - Test endpoint"
    ]
  });
});

// ✅✅✅ TEST FOR PIA INSTRUCT (NEW) ✅✅✅
app.get("/api/pia-instruct/test", (req, res) => {
  res.json({
    success: true,
    message: "PIA INSTRUCT API is working! ✅",
    timestamp: new Date().toISOString(),
    endpoints: [
      "GET /api/pia-instruct - Get all instruct records",
      "GET /api/pia-instruct/:id - Get record by ID",
      "POST /api/pia-instruct - Create new record (Insertion)",
      "PUT /api/pia-instruct/:id - Update record (Update)",
      "DELETE /api/pia-instruct - Soft delete multiple records (deleted)",
      "GET /api/pia-instruct/test - Test endpoint"
    ]
  });
});

// ✅✅✅ TEST FOR PIA FORMULA (NEW) ✅✅✅
app.get("/api/pia-formula/test", (req, res) => {
  res.json({
    success: true,
    message: "PIA FORMULA API is working! ✅",
    timestamp: new Date().toISOString(),
    endpoints: [
      "GET /api/pia-formula - Get all formula records",
      "GET /api/pia-formula/:id - Get record by ID",
      "POST /api/pia-formula - Create new record (Insertion)",
      "PUT /api/pia-formula/:id - Update record (Update)",
      "DELETE /api/pia-formula - Soft delete multiple records (deleted)",
      "GET /api/pia-formula/test - Test endpoint"
    ]
  });
});

// TEST FOR PIA-COPY
app.get("/api/pia-copy/test-all", (req, res) => {
  res.json({
    success: true,
    message: "PIA-COPY routes are working! ✅",
    timestamp: new Date().toISOString(),
    endpoints: [
      "GET /api/pia-copy/all-piasetup",
      "GET /api/pia-copy/sheetnames", 
      "GET /api/pia-copy/validate-email?email=EMAIL",
      "POST /api/pia-copy/save-piasetup",
      "DELETE /api/pia-copy/delete-piasetup?id=ID",
      "DELETE /api/pia-copy/bulk-delete-piasetup",
      "POST /api/pia-copy/copy-setup-to-user",
      "POST /api/pia-copy/copy-setup"
    ]
  });
});

// TEST PIANUMBERING
app.get("/api/pia/test", (req, res) => {
  res.json({
    success: true,
    message: "PIA (Pianumbering) route is working! ✅",
    timestamp: new Date().toISOString()
  });
});

// TEST PC VIEW PRINT ENDPOINT
app.get("/api/pc-view/print/test", (req, res) => {
  res.json({
    success: true,
    message: "PC View Print API is working! ✅",
    timestamp: new Date().toISOString(),
    endpoints: [
      "GET /api/pc-view/print/product-tag-print?c9=XXX&promono=YYY&promotype=ZZZ&sheetname=AAA",
      "GET /api/pc-view/print/health",
      "GET /api/pc-view/print/test"
    ]
  });
});

// HEALTH CHECK
app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Backend is healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    corsStatus: "ENABLED FOR ALL ORIGINS"
  });
});

// TEST ALL ROUTES
app.get("/api/routes", (req, res) => {
  res.json({
    success: true,
    routes: [
      { path: "/api/cors-test", description: "✅ TEST CORS - Check if CORS is working for all PCs" },
      { path: "/api/piamobile-iphone", description: "📱 IPHONE PROMO BACKEND - Raw data only, no computation!" },
      { path: "/api/pia-availability", description: "✅ PIA AVAILABILITY - Manage availability records with audit trail" },
      { path: "/api/pia-participated", description: "✅ PIA PARTICIPATED - Manage participated records with audit trail" },
      { path: "/api/pia-instruct", description: "✅ PIA INSTRUCT - Manage instruct records with audit trail" },
      { path: "/api/pia-formula", description: "✅ PIA FORMULA - Manage formula records with audit trail" },
      { path: "/api/priority-left", description: "PIA Left Panel Priority - Simple grouped Priority for left panel" },
      { path: "/api/piarules", description: "PIA Rules Page - Get promotype groups and showx list" },
      { path: "/api/piasetup-bulk", description: "PIA Setup Bulk Update - Bulk update promotype in PIASETUP" },
      { path: "/api/pia-promotype", description: "PIA Promotype Combo Box - Get promotype options from PIASETUP" },
      { path: "/api/registration", description: "User Registration Management - CHECK EMAIL, REGISTER, UPDATE" },
      { path: "/api/kickapp", description: "👢 KICK APP - User list with delete (permission controlled)" }, // <-- NEW
      { path: "/api/promo-delete", description: "🗑️ PROMO DELETE - Deactivate promos with 3-click daily limit" },
      { path: "/api/vendors", description: "📦 VENDOR MANAGEMENT - Manage vendor accounts in accesstbl" },
      { path: "/api/dcallowance", description: "🏭 DC ALLOWANCE - Manage DC allowance settings" },
      { path: "/api/pia-uploaded", description: "📋 PIA VIEW UPLOADED - View uploaded data filtered by user" },
      { path: "/api/pia-copy", description: "PIA Setup Management" },
      { path: "/api/pia", description: "PIA Numbering Configuration" },
      { path: "/api/piamobile", description: "PIA Mobile View" },
      { path: "/api/pia-transactions", description: "PIA Transactions" },
      { path: "/api/pia-filters", description: "PIA Filters" },
      { path: "/api/pc-view", description: "PC View Main" },
      { path: "/api/pc-view/print", description: "PC View Print Features" },
      { path: "/health", description: "Health check" }
    ]
  });
});

// 404 handler
app.use((req, res) => {
  console.log(`❌ 404: ${req.method} ${req.originalUrl}`);
  
  // Suggest CORS test endpoint
  if (req.originalUrl.includes("cors") || req.originalUrl.includes("CORS")) {
    return res.status(404).json({ 
      success: false,
      message: "CORS test endpoint not found. Try:",
      suggestedEndpoint: "GET /api/cors-test - Test CORS configuration"
    });
  }
  
  // 📱 Suggest iPhone Promo endpoint
  if (req.originalUrl.includes("iphone") || req.originalUrl.includes("IPHONE")) {
    return res.status(404).json({ 
      success: false,
      message: "iPhone Promo endpoint not found. Available endpoints:",
      suggestedEndpoints: [
        "POST /api/piamobile-iphone/get-product-by-sku - Get iPhone promo product",
        "POST /api/piamobile-iphone/check-promo - Check promo status",
        "GET /api/piamobile-iphone/test - Test endpoint"
      ]
    });
  }
  
  // ✅ Suggest PIA Availability endpoint
  if (req.originalUrl.includes("availability") || req.originalUrl.includes("AVAILABILITY")) {
    return res.status(404).json({ 
      success: false,
      message: "PIA Availability endpoint not found. Available endpoints:",
      suggestedEndpoints: [
        "GET /api/pia-availability - Get all availability records",
        "POST /api/pia-availability - Create new record",
        "PUT /api/pia-availability/:id - Update record",
        "DELETE /api/pia-availability - Soft delete multiple records"
      ]
    });
  }
  
  // ✅ Suggest PIA Participated endpoint
  if (req.originalUrl.includes("participated") || req.originalUrl.includes("PARTICIPATED")) {
    return res.status(404).json({ 
      success: false,
      message: "PIA Participated endpoint not found. Available endpoints:",
      suggestedEndpoints: [
        "GET /api/pia-participated - Get all participated records",
        "POST /api/pia-participated - Create new record",
        "PUT /api/pia-participated/:id - Update record",
        "DELETE /api/pia-participated - Soft delete multiple records"
      ]
    });
  }
  
  // ✅ Suggest PIA Instruct endpoint
  if (req.originalUrl.includes("instruct") || req.originalUrl.includes("INSTRUCT")) {
    return res.status(404).json({ 
      success: false,
      message: "PIA Instruct endpoint not found. Available endpoints:",
      suggestedEndpoints: [
        "GET /api/pia-instruct - Get all instruct records",
        "POST /api/pia-instruct - Create new record",
        "PUT /api/pia-instruct/:id - Update record",
        "DELETE /api/pia-instruct - Soft delete multiple records"
      ]
    });
  }
  
  // ✅ Suggest PIA Formula endpoint
  if (req.originalUrl.includes("formula") || req.originalUrl.includes("FORMULA")) {
    return res.status(404).json({ 
      success: false,
      message: "PIA Formula endpoint not found. Available endpoints:",
      suggestedEndpoints: [
        "GET /api/pia-formula - Get all formula records",
        "POST /api/pia-formula - Create new record",
        "PUT /api/pia-formula/:id - Update record",
        "DELETE /api/pia-formula - Soft delete multiple records"
      ]
    });
  }
  
  // Suggest Priority Left Panel endpoint
  if (req.originalUrl.includes("priority-left")) {
    return res.status(404).json({ 
      success: false,
      message: "Priority Left Panel endpoint not found. Available endpoints:",
      suggestedEndpoints: [
        "GET /api/priority-left/left-panel-priority - Get Priority for left panel (simple grouped)",
        "GET /api/priority-left/test - Test endpoint"
      ]
    });
  }
  
  // Suggest PIA Rules endpoint
  if (req.originalUrl.includes("piarules")) {
    return res.status(404).json({ 
      success: false,
      message: "PIA Rules endpoint not found. Available endpoints:",
      suggestedEndpoints: [
        "GET /api/piarules/promotype-groups - Get promotype groups from PIASETUP",
        "GET /api/piarules/active-showx - Get active showx from PIACONTROL",
        "GET /api/piarules/test - Test endpoint"
      ]
    });
  }
  
  // 👢 Suggest Kick App endpoint (NEW)
  if (req.originalUrl.includes("kickapp") || req.originalUrl.includes("KICKAPP")) {
    return res.status(404).json({ 
      success: false,
      message: "Kick App endpoint not found. Available endpoints:",
      suggestedEndpoints: [
        "GET /api/kickapp/all-users?writerEmail=... - Get all users (filtered by permission)",
        "DELETE /api/kickapp/delete-user - Delete a user (soft delete, permission checked)",
        "Add ?writerEmail to test filtered list"
      ]
    });
  }
  
  res.status(404).json({ 
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} not found`,
    help: "Visit GET /api/routes for available endpoints",
    corsTest: "Test CORS: GET /api/cors-test"
  });
});

// Start HTTP server
const server = app.listen(PORT, HOST, () => {
  console.log(`🚀 RRHI Backend running on http://${HOST}:${PORT}`);
  console.log(`📍 http://192.168.100.6:${PORT}`);
  console.log(`🕒 ${new Date().toLocaleString()}`);
  console.log(`✅ All routes loaded. Visit GET /api/routes for list.`);
});

// Handle server errors
server.on('error', (error) => {
  console.error('❌ Server error:', error);
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use!`);
    process.exit(1);
  }
});

// Keep process alive
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM received, closing server...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\n👋 SIGINT received, closing server...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});