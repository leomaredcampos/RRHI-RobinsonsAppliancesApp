import express from 'express';
import * as XLSX from 'xlsx';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = express.Router();

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { 
    fileSize: 100 * 1024 * 1024,
    files: 1,
    fields: 10,
    fieldSize: 1024 * 1024
  }
});

// Helper function to format date to yyyy/mm/dd
const formatDate = (value) => {
  if (!value || value === '') return '';
  
  try {
    let date;
    
    if (typeof value === 'number' && value > 40000) {
      const excelEpoch = new Date(1899, 11, 30);
      date = new Date(excelEpoch.getTime() + value * 86400000);
    } 
    else if (typeof value === 'string') {
      date = new Date(value);
    }
    else if (value instanceof Date) {
      date = value;
    }
    else {
      return String(value);
    }
    
    if (!date || isNaN(date.getTime())) {
      return String(value);
    }
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}/${month}/${day}`;
  } catch (e) {
    return String(value);
  }
};

router.post('/extract-unreceived-po-stream', upload.single('file'), async (req, res) => {
  console.log('📥 POST /api/extract-unreceived-po-stream - MEMORY extraction');
  
  req.setTimeout(600000);
  res.setTimeout(600000);
  
  if (!req.file) {
    return res.status(400).json({ 
      success: false, 
      message: 'No file uploaded' 
    });
  }

  const t0 = Date.now();
  
  try {
    const fileSizeMB = (req.file.size / 1024 / 1024).toFixed(2);
    console.log(`📊 File received: ${fileSizeMB} MB`);
    
    const t1 = Date.now();
    console.log(`⏱️ File upload: ${t1 - t0}ms`);
    
    console.log('🔄 Loading workbook from memory...');
    const workbook = XLSX.read(req.file.buffer, { type: 'buffer', cellText: true, cellDates: true });
    
    const worksheet = workbook.Sheets['Unreceived PO'];
    
    if (!worksheet) {
      return res.status(404).json({
        success: false,
        message: 'Sheet "Unreceived PO" not found in Excel file!'
      });
    }
    
    console.log(`✅ Processing "Unreceived PO" sheet...`);
    
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
    const extracted = [];
    let rowCount = 0;
    
    // Skip header row (index 0)
    for (let i = 1; i < jsonData.length; i++) {
      const row = jsonData[i];
      
      // Column I is index 8 (0-based)
      const skuValue = row[8];
      
      if (!skuValue || skuValue === '') {
        console.log(`⏹️ Stopped at row ${i + 1}: SKU is null/empty`);
        break;
      }
      
      const data = {
        buyer: row[0] ? String(row[0]).trim() : '',
        status: row[1] ? String(row[1]).trim() : '',
        canceldate: formatDate(row[2]),
        entrydate: formatDate(row[3]),
        expectedreceiptdate: formatDate(row[4]),
        location2: row[5] ? String(row[5]).trim() : '',
        storename: row[6] ? String(row[6]).trim() : '',
        pono: row[7] ? String(row[7]).trim() : '',
        skuno: row[8] ? String(row[8]).trim() : '',
        itemdescription: row[9] ? String(row[9]).trim() : '',
        qty: row[10] ? String(row[10]).trim() : '',
        buycost: row[11] ? String(row[11]).trim() : '',
        qtyreceived: row[12] ? String(row[12]).trim() : '',
        vendorno: row[13] ? String(row[13]).trim() : '',
        dept: row[14] ? String(row[14]).trim() : '',
        subdept: row[15] ? String(row[15]).trim() : '',
        classx: row[16] ? String(row[16]).trim() : '',
        subclassx: row[17] ? String(row[17]).trim() : '',
        ponote1: row[18] ? String(row[18]).trim() : '',
        ponote2: row[19] ? String(row[19]).trim() : '',
        ponot3: row[20] ? String(row[20]).trim() : '',
        pomals: row[21] ? String(row[21]).trim() : '',
        totalporetail: row[22] ? String(row[22]).trim() : '',
        unitretail: row[23] ? String(row[23]).trim() : '',
        totalpocost: row[24] ? String(row[24]).trim() : '',
        iatrb4: row[25] ? String(row[25]).trim() : ''
      };
      
      extracted.push(data);
      rowCount++;
      
      if (rowCount % 1000 === 0) {
        console.log(`  📊 Processed ${rowCount} rows...`);
      }
    }
    
    const t2 = Date.now();
    console.log(`⏱️ Memory extraction: ${t2 - t1}ms`);
    
    const t3 = Date.now();
    console.log(`⏱️ TOTAL: ${t3 - t0}ms`);
    console.log(`✅ Extracted ${extracted.length} rows`);
    
    res.json({
      success: true,
      data: extracted,
      count: extracted.length,
      timing: {
        upload: t1 - t0,
        extraction: t2 - t1,
        total: t3 - t0
      }
    });
    
  } catch (error) {
    console.error('❌ Memory extract error:', error);
    
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

export default router;
