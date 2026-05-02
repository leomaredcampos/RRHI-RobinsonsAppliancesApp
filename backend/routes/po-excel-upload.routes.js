import express from 'express';
import multer from 'multer';
import * as XLSX from 'xlsx';
import pool from '../utils/database.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

const uploadsDir = path.join(__dirname, '..', 'uploads', 'temp');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDir,
    filename: (req, file, cb) => {
      const safeName = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
      cb(null, `po-${Date.now()}-${safeName}`);
    }
  }),
  limits: { fileSize: 100 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const ok = ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel'].includes(file.mimetype);
    cb(ok ? null : new Error('Only Excel files allowed'), ok);
  }
});

const cleanupFile = (p) => { try { if (p && fs.existsSync(p)) fs.unlinkSync(p); } catch (e) { /* */ } };
const getUserEmail = (req) => req.headers['x-user-email'] || req.headers['email'] || req.query.email || 'unknown@email.com';

// Validate file path is inside uploadsDir to prevent path traversal
const validateFilePath = (filePath) => {
  const resolved = path.resolve(filePath);
  const resolvedUploadsDir = path.resolve(uploadsDir);
  if (!resolved.startsWith(resolvedUploadsDir)) {
    throw new Error('Invalid file path');
  }
  return resolved;
};

// ========== SHEETJS READER ==========
// Reads Excel file using SheetJS

async function streamExcelSheets(filePath) {
  const workbook = XLSX.readFile(filePath, { cellText: true, cellDates: true });
  const sheets = {};

  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: null });
    
    if (jsonData.length === 0) continue;
    
    const headerRow = jsonData[0].map(cell => cell !== null && cell !== undefined ? String(cell).trim() : null);
    const rows = jsonData.slice(1).map(row => 
      row.map(cell => cell !== null && cell !== undefined ? String(cell).trim() : null)
    );
    
    sheets[sheetName] = { headerRow, rows };
  }

  return sheets;
}

// ========== COLUMN NAME MAPS ==========

const UNRECEIVED_COL_MAP = {
  'buyer': 'buyer', 'status': 'status',
  'canceldate': 'canceldate', 'cancel date': 'canceldate',
  'entrydate': 'entrydate', 'entry date': 'entrydate',
  'expectedreceiptdate': 'expectedreceiptdate', 'expected receipt date': 'expectedreceiptdate', 'expected date': 'expectedreceiptdate',
  'location2': 'location2', 'location': 'location2',
  'storename': 'storename', 'store name': 'storename', 'store': 'storename',
  'pono': 'pono', 'po no': 'pono', 'po no.': 'pono',
  'skuno': 'skuno', 'sku no': 'skuno', 'sku no.': 'skuno', 'sku': 'skuno',
  'itemdescription': 'itemdescription', 'item description': 'itemdescription', 'description': 'itemdescription',
  'qty': 'qty', 'buycost': 'buycost', 'buy cost': 'buycost',
  'qtyreceived': 'qtyreceived', 'qty received': 'qtyreceived',
  'vendorno': 'vendorno', 'vendor no': 'vendorno', 'vendor no.': 'vendorno', 'vendor': 'vendorno',
  'dept': 'dept', 'subdept': 'subdept', 'sub-dept': 'subdept', 'sub dept': 'subdept',
  'classx': 'classx', 'class': 'classx',
  'subclassx': 'subclassx', 'sub-class': 'subclassx', 'sub class': 'subclassx',
  'ponote1': 'ponote1', 'po note 1': 'ponote1', 'ponote2': 'ponote2', 'po note 2': 'ponote2',
  'ponot3': 'ponot3', 'pomals': 'pomals',
  'totalporetail': 'totalporetail', 'total po retail': 'totalporetail',
  'unitretail': 'unitretail', 'unit retail': 'unitretail',
  'totalpocost': 'totalpocost', 'total po cost': 'totalpocost',
  'iatrb4': 'iatrb4'
};

const INVENTORY_COL_MAP = {
  'idept': 'idept', 'i dept': 'idept',
  'subdept': 'subdept', 'sub dept': 'subdept', 'sub-dept': 'subdept',
  'classx': 'classx', 'class': 'classx',
  'subclassx': 'subclassx', 'sub class': 'subclassx', 'sub-class': 'subclassx',
  'store': 'store', 'storename': 'storename', 'store name': 'storename',
  'vendorname': 'vendorname', 'vendor name': 'vendorname',
  'skuno': 'skuno', 'sku no': 'skuno', 'sku': 'skuno',
  'itemdescription': 'itemdescription', 'item description': 'itemdescription',
  'onhand': 'onhand', 'on hand': 'onhand',
  'extendedhomecost': 'extendedhomecost', 'extended home cost': 'extendedhomecost',
  'skutype': 'skutype', 'sku type': 'skutype',
  'status': 'status', 'attributex': 'attributex', 'attribute': 'attributex',
  'srpx': 'srpx', 'srp': 'srpx'
};

const PO_RECEIVED_COLS = [
  null, 'buyercode', 'entrydate', 'edate', 'rdate', 'storecode', 'storename',
  'sku', 'idescription', 'qtyx', 'qtyr', 'costx', 'pono',
  'vendorno', 'vname', 'deptcode', 'subdept', 'classx', 'subclass',
  'rno', 'tpocost', 'tcost', 'allowancex', 'afaln', 'dsccost',
  'unitretail', 'totalporetail', 'ponote1', 'ponote2', 'ponote3',
  'ponumb01', 'postat', 'asfalp', 'iatrb4'
];

// ========== HELPERS ==========

function buildHeaderMap(headerRow, colNameMap) {
  const map = {};
  for (let i = 1; i < headerRow.length; i++) {
    if (!headerRow[i]) continue;
    const normalized = headerRow[i].toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
    if (colNameMap[normalized]) map[colNameMap[normalized]] = i;
  }
  return map;
}

function rowToData(rowValues, headerMap) {
  const data = {};
  for (const [dbCol, colIdx] of Object.entries(headerMap)) {
    data[dbCol] = rowValues[colIdx] || null;
  }
  return data;
}

function convertExcelDate(value) {
  if (!value) return value;
  const num = parseFloat(value);
  if (!isNaN(num) && num > 40000) {
    const d = new Date(1899, 11, 30);
    d.setDate(d.getDate() + num);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  return value;
}

// ========== BULK DB OPERATIONS ==========

async function bulkInsert(tableName, rows, userEmail) {
  if (rows.length === 0) return 0;
  const cols = Object.keys(rows[0]);
  const colNames = [...cols, 'emailx', 'datemade', 'writemade'].join(', ');
  const values = [];
  const placeholders = [];
  let idx = 1;

  for (const row of rows) {
    const ph = [];
    for (const col of cols) { values.push(row[col]); ph.push(`$${idx++}`); }
    values.push(userEmail); ph.push(`$${idx++}`);
    ph.push('NOW()');
    values.push('Insertion'); ph.push(`$${idx++}`);
    placeholders.push(`(${ph.join(', ')})`);
  }

  await pool.query(`INSERT INTO ${tableName} (${colNames}) VALUES ${placeholders.join(', ')}`, values);
  return rows.length;
}

async function processChunk(tableName, chunk, primaryKeys, userEmail) {
  const results = { inserted: 0, updated: 0, skipped: 0 };
  const insertBatch = [];

  for (const data of chunk) {
    const pkValues = primaryKeys.map(k => data[k]);
    if (pkValues.some(v => !v)) { results.skipped++; continue; }

    try {
      const where = primaryKeys.map((k, i) => `${k} = $${i + 1}`).join(' AND ');
      const res = await pool.query(`SELECT * FROM ${tableName} WHERE ${where}`, pkValues);

      if (res.rows.length === 0) {
        insertBatch.push(data);
      } else {
        // Check for changes
        let hasChanges = false;
        for (const [key, value] of Object.entries(data)) {
          if (primaryKeys.includes(key)) continue;
          let existing = res.rows[0][key] != null ? String(res.rows[0][key]).trim() : null;
          let newVal = value != null ? String(value).trim() : null;
          if (['canceldate', 'entrydate', 'expectedreceiptdate', 'edate', 'rdate'].includes(key)) {
            if (existing?.includes(' ')) existing = existing.split(' ')[0];
            if (newVal?.includes(' ')) newVal = newVal.split(' ')[0];
          }
          if (existing !== newVal) { hasChanges = true; break; }
        }

        if (hasChanges) {
          const updates = []; const vals = []; let ui = 1;
          for (const [key, value] of Object.entries(data)) {
            if (primaryKeys.includes(key)) continue;
            updates.push(`${key} = $${ui}`); vals.push(value); ui++;
          }
          updates.push(`datemade = NOW()`, `emailx = $${ui}`, `writemade = $${ui + 1}`);
          vals.push(userEmail, 'Update');
          for (const pk of primaryKeys) vals.push(data[pk]);
          const pkWhere = primaryKeys.map((k, i) => `${k} = $${ui + 2 + i}`).join(' AND ');
          await pool.query(`UPDATE ${tableName} SET ${updates.join(', ')} WHERE ${pkWhere}`, vals);
          results.updated++;
        } else {
          results.skipped++;
        }
      }
    } catch (err) {
      console.error(`Error processing ${tableName}:`, err.message);
    }
  }

  if (insertBatch.length > 0) {
    try {
      results.inserted += await bulkInsert(tableName, insertBatch, userEmail);
    } catch (err) {
      console.error(`Bulk insert ${tableName} error:`, err.message);
    }
  }

  return results;
}

async function processSheet(tableName, allData, primaryKeys, userEmail) {
  const results = { inserted: 0, updated: 0, skipped: 0, errors: [] };
  const chunkSize = 500;

  for (let i = 0; i < allData.length; i += chunkSize) {
    const chunk = allData.slice(i, i + chunkSize);
    const r = await processChunk(tableName, chunk, primaryKeys, userEmail);
    results.inserted += r.inserted;
    results.updated += r.updated;
    results.skipped += r.skipped;
    console.log(`✅ ${tableName}: ${Math.min(i + chunkSize, allData.length)}/${allData.length} - I:${results.inserted} U:${results.updated} S:${results.skipped}`);
  }

  return results;
}

// ========== MAIN UPLOAD ENDPOINT ==========

router.post('/upload-poreleased', upload.single('file'), async (req, res) => {
  console.log('📤 Upload started...');
  req.setTimeout(2700000); // 45 minutes
  res.setTimeout(2700000); // 45 minutes

  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    console.log('📄 File:', req.file.originalname, 'Size:', req.file.size);
    const userEmail = getUserEmail(req);
    const tempPath = validateFilePath(req.file.path);

    console.log('🔄 Streaming workbook...');
    const sheets = await streamExcelSheets(tempPath);
    cleanupFile(tempPath);

    console.log('📋 Sheets found:', Object.keys(sheets).join(', '));

    const results = {
      unreceivedPO: { inserted: 0, updated: 0, skipped: 0, errors: [] },
      inventory: { inserted: 0, updated: 0, skipped: 0, errors: [] },
      poReceived: { inserted: 0, updated: 0, skipped: 0, errors: [] }
    };

    let foundAny = false;

    // Unreceived PO
    if (sheets['Unreceived PO']) {
      foundAny = true;
      const { headerRow, rows } = sheets['Unreceived PO'];
      const headerMap = buildHeaderMap(headerRow, UNRECEIVED_COL_MAP);
      console.log(`📋 Unreceived PO: ${rows.length} rows, ${Object.keys(headerMap).length} columns`);

      const dateFields = ['canceldate', 'entrydate', 'expectedreceiptdate'];
      const allData = rows
        .map(r => rowToData(r, headerMap))
        .map(d => { for (const f of dateFields) { if (d[f]) d[f] = convertExcelDate(d[f]); } return d; })
        .filter(d => d.pono && d.skuno && d.vendorno && d.buyer && d.location2);

      results.unreceivedPO = await processSheet('pononreleasedtbl', allData, ['pono', 'skuno', 'vendorno', 'buyer', 'location2'], userEmail);
      // Free memory
      delete sheets['Unreceived PO'];
    }

    // Inventory
    if (sheets['Inventory']) {
      foundAny = true;
      const { headerRow, rows } = sheets['Inventory'];
      const headerMap = buildHeaderMap(headerRow, INVENTORY_COL_MAP);
      console.log(`📋 Inventory: ${rows.length} rows, ${Object.keys(headerMap).length} columns`);

      const allData = rows
        .map(r => rowToData(r, headerMap))
        .filter(d => d.vendorname && d.skuno && d.store);

      results.inventory = await processSheet('inventorytbl', allData, ['vendorname', 'skuno', 'store'], userEmail);

      // Also insert to inventorytbl2
      try {
        const newRows = allData.slice(0, results.inventory.inserted);
        if (newRows.length > 0) await bulkInsert('inventorytbl2', newRows, userEmail);
      } catch (e) { console.error('inventorytbl2 error:', e.message); }

      delete sheets['Inventory'];
    }

    // PO Received
    if (sheets['PO Received']) {
      foundAny = true;
      const { rows } = sheets['PO Received'];
      console.log(`📋 PO Received: ${rows.length} rows`);

      const allData = rows.map(r => {
        const data = {};
        for (let i = 1; i < PO_RECEIVED_COLS.length; i++) {
          if (!PO_RECEIVED_COLS[i]) continue;
          let val = r[i] || null;
          if (['entrydate', 'edate', 'rdate'].includes(PO_RECEIVED_COLS[i])) val = convertExcelDate(val);
          data[PO_RECEIVED_COLS[i]] = val;
        }
        return data;
      }).filter(d => d.pono && d.sku && d.vendorno && d.buyercode);

      results.poReceived = await processSheet('poreleasedtbl', allData, ['pono', 'sku', 'vendorno', 'buyercode'], userEmail);
      delete sheets['PO Received'];
    }

    if (!foundAny) {
      return res.status(400).json({ success: false, message: 'No valid sheets found (Unreceived PO, Inventory, or PO Received)' });
    }

    console.log('✅ Processing complete!');
    res.json({ success: true, message: 'Excel file processed successfully', results });
  } catch (error) {
    console.error('❌ Upload error:', error);
    try { cleanupFile(validateFilePath(req.file?.path)); } catch (e) { /* */ }
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== EXTRACT ENDPOINT ==========

router.post('/extract-unreceived-po', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const safePath = validateFilePath(req.file.path);
    const sheets = await streamExcelSheets(safePath);
    cleanupFile(safePath);

    if (!sheets['Unreceived PO']) {
      return res.status(400).json({ success: false, message: 'Sheet "Unreceived PO" not found' });
    }

    const { headerRow, rows } = sheets['Unreceived PO'];
    const headerMap = buildHeaderMap(headerRow, UNRECEIVED_COL_MAP);

    const extracted = rows
      .map(r => rowToData(r, headerMap))
      .filter(d => d.pono && d.skuno && d.vendorno && d.buyer && d.location2);

    console.log('✅ Extracted', extracted.length, 'rows');
    res.json({ success: true, count: extracted.length, data: extracted });
  } catch (error) {
    console.error('❌ Extract error:', error);
    try { cleanupFile(validateFilePath(req.file?.path)); } catch (e) { /* */ }
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== GET DATA ==========

router.get('/get-poreleased', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10));
    const limit = Math.min(1000, Math.max(1, parseInt(String(req.query.limit || '30'), 10)));
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM pononreleasedtbl';
    const allowedSorts = ['pono', 'skuno', 'vendorno', 'buyer', 'datemade'];
    const allowedOrders = ['ASC', 'DESC'];
    const sort = typeof req.query.sort === 'string' ? req.query.sort : '';
    const order = typeof req.query.order === 'string' ? req.query.order.toUpperCase() : '';
    if (sort && allowedSorts.includes(sort) && order && allowedOrders.includes(order)) {
      query += ` ORDER BY ${sort} ${order}`;
    }
    query += ` LIMIT $1 OFFSET $2`;

    const result = await pool.query(query, [limit, offset]);
    const countResult = await pool.query('SELECT COUNT(*) FROM pononreleasedtbl');

    res.json({ success: true, rows: result.rows, total: parseInt(countResult.rows[0].count) });
  } catch (error) {
    console.error('Get data error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
