// backend/routes/pia-extract.routes.js - COMPLETE WITH DUPLICATION FIX
import express from "express";
import db from "../utils/database.js";

const router = express.Router();

// ==========================
// 1. EXTRACT FROM EXCEL (FOR MAP BUTTON)
// ==========================
router.post("/extract-from-excel", async (req, res) => {
  try {
    const { 
      email, 
      sheetname, 
      excelData, 
      columnConfig,
      promoNo, 
      promoType, 
      storeCodes, 
      startDate, 
      endDate 
    } = req.body;
    
    if (!email || !sheetname || !excelData || !Array.isArray(excelData)) {
      return res.status(400).json({
        success: false,
        message: "Required fields missing"
      });
    }
    
    if (!columnConfig || !Array.isArray(columnConfig)) {
      return res.status(400).json({
        success: false,
        message: "columnConfig is required"
      });
    }
    
    const columnMapping = {};
    const columnTypes = {};
    columnConfig.forEach(col => {
      if (col.columnname && col.sheetcolumn) {
        columnMapping[col.columnname] = col.sheetcolumn;
        columnTypes[col.columnname] = (col.columntype || "No").toLowerCase();
      }
    });

    // Organize by type
    const addColumns = [], minusColumns = [], mopColumns = [], expColumns = [], freebiesColumns = [], otherColumns = [];
    columnConfig.forEach(col => {
      const colType = (col.columntype || "No").toLowerCase();
      const colName = (col.columnname || "").toLowerCase();
      const colInfo = { name: col.columnname, type: colType, sheetcol: col.sheetcolumn };
      if (colType === "add") addColumns.push(colInfo);
      else if (colType === "minus") minusColumns.push(colInfo);
      else if (colType === "mop") mopColumns.push(colInfo);
      else if (colType === "exp") expColumns.push(colInfo);
      else if (colName.includes('freebies')) freebiesColumns.push(colInfo);
      else otherColumns.push(colInfo);
    });

    const datagridData = [];
    let rowCounter = 1;

    const baseColumns = ["SKU", "Description", "Brand", "Cost", "SRP"];

    excelData.forEach((excelRow, rowIndex) => {
      const sourceRowNum = rowIndex + 1;

      // ===== GET BASE COLUMNS =====
      let sku = "", description = "", brand = "", cost = "", srp = "";
      columnConfig.forEach(col => {
        const colName = (col.columnname || "").toLowerCase();
        const val = excelRow[col.columnname] || "";
        if (colName.includes('sku')) sku = val;
        if (colName.includes('description') || colName.includes('model')) description = val;
        if (colName.includes('brand')) brand = val;
        if (colName.includes('cost')) cost = val;
        if (colName.includes('srp')) srp = val;
      });

      // ===== COLLECT FREE ITEMS =====
      const freeItemsList = [];
      mopColumns.concat(expColumns).forEach(col => {
        const val = excelRow[col.name] || "";
        if (val.toString().trim() !== "") freeItemsList.push(val.toString().trim());
      });

      // ===== COLLECT FREEBIES =====
      const freebiesList = [];
      freebiesColumns.forEach(col => {
        const val = excelRow[col.name] || "";
        if (val.toString().trim() !== "") freebiesList.push(val.toString().trim());
      });

      // Remove duplicates
      const uniqueFreeItems = [...new Set(freeItemsList)];
      const uniqueFreebies = [...new Set(freebiesList)];

      // ===== CREATE BASE ROW =====
      const baseRow = {
        id: rowCounter++,
        SKU: sku,
        Description: description,
        Brand: brand,
        Cost: cost,
        SRP: srp,
        Remarks: "",
        Adjustment: "",
        Amount: "",
        "Free Item": uniqueFreeItems.join('\n'),
        "Freebies": uniqueFreebies.join('\n'),
        Calc: "",
        _sourceRow: sourceRowNum,
        _rowNumber: sourceRowNum
      };

      // ===== ADD "No" COLUMNS (excluding base columns) =====
      otherColumns.forEach(col => {
        if (!baseColumns.includes(col.name)) {
          baseRow[col.name] = excelRow[col.name] || "";
        }
      });

      // ===== PROCESS ADD COLUMNS =====
      addColumns.forEach(col => {
        const val = excelRow[col.name] || "";
        const num = parseFloat(val.toString().replace(/,/g, '').trim());
        if (!isNaN(num) && num > 0) {
          datagridData.push({
            ...baseRow,
            id: rowCounter++,
            Adjustment: col.name,
            Amount: num,
            _sourceRow: sourceRowNum,
            _adjustmentType: "Add",
            AdjustmentType: "Add"
          });
        }
      });

      // ===== PROCESS MINUS COLUMNS =====
      minusColumns.forEach(col => {
        const val = excelRow[col.name] || "";
        const num = parseFloat(val.toString().replace(/,/g, '').trim());
        if (!isNaN(num) && num > 0) {
          datagridData.push({
            ...baseRow,
            id: rowCounter++,
            Adjustment: col.name,
            Amount: num,
            _sourceRow: sourceRowNum,
            _adjustmentType: "Minus",
            AdjustmentType: "Minus"
          });
        }
      });

      // ===== FREE ITEMS ROW =====
      if (uniqueFreeItems.length > 0) {
        datagridData.push({
          ...baseRow,
          id: rowCounter++,
          Adjustment: "Free Item",
          Amount: "",
          _sourceRow: sourceRowNum,
          _adjustmentType: "Free",
          AdjustmentType: "Free"
        });
      }

      // ===== FREEBIES ROW =====
      if (uniqueFreebies.length > 0) {
        datagridData.push({
          ...baseRow,
          id: rowCounter++,
          Adjustment: "Freebies",
          Amount: "",
          "Freebies": uniqueFreebies.join('\n'),
          _sourceRow: sourceRowNum,
          _adjustmentType: "Freebies",
          AdjustmentType: "Freebies"
        });
      }

      // ===== ADD BASE ROW IF NO ADJUSTMENTS =====
      const rowsForThisSource = datagridData.filter(r => r._sourceRow === sourceRowNum);
      if (rowsForThisSource.length === 0) datagridData.push(baseRow);
    });

    // ===== DUPLICATE FOR STORE CODES =====
    const finalDatagridData = [];
    if (storeCodes && Array.isArray(storeCodes) && storeCodes.length > 0) {
      storeCodes.forEach(storeCode => {
        datagridData.forEach(row => {
          finalDatagridData.push({ ...row, StoreCode: storeCode, id: rowCounter++ });
        });
      });
    } else {
      finalDatagridData.push(...datagridData);
    }

    res.json({
      success: true,
      email,
      sheetname,
      conversionSummary: {
        originalRows: excelData.length,
        datagridRows: datagridData.length,
        finalRows: finalDatagridData.length
      },
      datagridData: finalDatagridData
    });

  } catch (err) {
    console.error("❌ EXTRACT-FROM-EXCEL ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================
// 2. GET COLUMNS WITH TYPES
// ==========================
router.get("/columns-with-types", async (req, res) => {
  try {
    const { email, sheetname } = req.query;
    if (!email || !sheetname) return res.status(400).json({ success: false, message: "Email and sheetname required" });

    const sql = `
      SELECT nox, columnname, sheetcolumn, rowstart, columntype, mopx, unittime
      FROM piacolset 
      WHERE useremail = $1 AND sheetname = $2 AND writemade != 'deleted'
      ORDER BY sheetcolumn
    `;
    const result = await db.query(sql, [email, sheetname]);

    if (result.rows.length === 0) return res.json({ success: false, message: `No configuration found for ${sheetname}` });

    const typeCount = { No: 0, Add: 0, Minus: 0, MOP: 0, EXP: 0 };
    result.rows.forEach(row => {
      const type = (row.columntype || "No").toLowerCase();
      if (type === "add") typeCount.Add++;
      else if (type === "minus") typeCount.Minus++;
      else if (type === "mop") typeCount.MOP++;
      else if (type === "exp") typeCount.EXP++;
      else typeCount.No++;
    });

    res.json({ success: true, columns: result.rows, total: result.rows.length, typeCount, rowstart: result.rows[0]?.rowstart || 1 });
  } catch (err) {
    console.error("❌ COLUMNS-WITH-TYPES ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================
// 3. EXTRACT FROM DATAGRID (FOR SUBMIT BUTTON)
// ==========================
router.post("/extract-from-datagrid", async (req, res) => {
  try {
    const { email, sheetname, datagridData, promoNo, promoType, storeCodes, startDate, endDate } = req.body;
    if (!email || !sheetname || !datagridData || !Array.isArray(datagridData))
      return res.status(400).json({ success: false, message: "Email, sheetname, and datagridData required" });

    const configSQL = `
      SELECT nox, columnname, sheetcolumn, rowstart, columntype, mopx, unittime
      FROM piacolset 
      WHERE useremail = $1 AND sheetname = $2 AND writemade != 'deleted'
      ORDER BY nox
    `;
    const configResult = await db.query(configSQL, [email, sheetname]);
    if (configResult.rows.length === 0) return res.json({ success: false, message: `No piacolset configuration found for sheet: ${sheetname}` });

    const transactionData = [];
    const errors = [];
    const baseColumns = ["SKU", "Description", "Brand", "Cost", "SRP"];

    const rowsBySku = {};
    datagridData.forEach(row => {
      const sku = row.SKU || row.sku || "";
      if (!rowsBySku[sku]) rowsBySku[sku] = [];
      rowsBySku[sku].push(row);
    });

    Object.keys(rowsBySku).forEach(sku => {
      const skuRows = rowsBySku[sku];
      const firstRow = skuRows[0];
      const defaultValues = {
        sku,
        description: firstRow.Description || firstRow.description || "",
        brand: firstRow.Brand || firstRow.brand || "",
        cost: firstRow.Cost || firstRow.cost || "",
        srp: firstRow.SRP || firstRow.srp || "",
        sheetname,
        remarks: firstRow.Remarks || firstRow.remarks || ""
      };

      skuRows.forEach(row => {
        const adjustment = row.Adjustment || row.adjustment || "";
        const amount = row.Amount || row.amount || 0;
        const freeItem = row["Free Item"] || row.FreeItem || "";
        const freebies = row["Freebies"] || row.freebies || "";

        const matchingConfig = configResult.rows.find(col => col.columnname === adjustment);
        const colType = matchingConfig ? (matchingConfig.columntype?.toLowerCase() || "no") : "no";

        let shouldInsert = false;
        if (colType === "add" || colType === "minus") shouldInsert = parseFloat(amount) > 0;
        else if (colType === "mop" || adjustment === "Free Item") shouldInsert = freeItem.trim() !== "";
        else if (colType === "exp") shouldInsert = true;
        else if (adjustment === "Freebies") shouldInsert = freebies.trim() !== "";
        else if (colType === "no") shouldInsert = true;

        if (!shouldInsert) return;

        transactionData.push({
          columnid: matchingConfig ? (matchingConfig.nox || 0) : 0,
          sku: defaultValues.sku,
          descriptionx: defaultValues.description,
          brandx: defaultValues.brand,
          costx: defaultValues.cost,
          srpx: defaultValues.srp,
          adjustmentx: adjustment,
          amountx: colType === "add" || colType === "minus" ? parseFloat(amount) || 0 : 0,
          mopx: matchingConfig ? (matchingConfig.mopx || 0) : 0,
          mopshow: matchingConfig ? (matchingConfig.mopx?.toString() || "0") : "0",
          unittime: matchingConfig ? (matchingConfig.unittime || "") : "",
          freeitem: freeItem,
          freebies: freebies,
          sheetname: defaultValues.sheetname,
          remarksx: defaultValues.remarks,
          calcx: matchingConfig ? (matchingConfig.columntype || "") : "",
          promotype: promoType || "",
          storecode: row.StoreCode || "",
          startdate: startDate || new Date().toISOString().split('T')[0],
          enddate: endDate || new Date().toISOString().split('T')[0],
          emailuploader: email,
          promono: parseInt(promoNo) || 0,
          writemade: "insertion",
          writeremail: email,
          capacityx: "",
          typex: "",
          sellalone: ""
        });
      });
    });

    res.json({ success: true, email, sheetname, transactionData, totalRows: transactionData.length, errors: errors.length > 0 ? errors : null });
  } catch (err) {
    console.error("❌ EXTRACT-FROM-DATAGRID ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================
// 4. VALIDATE DATAGRID
// ==========================
router.post("/validate-datagrid", async (req, res) => {
  try {
    const { datagridData } = req.body;
    if (!datagridData || !Array.isArray(datagridData)) return res.json({ success: false, message: "datagridData array is required" });

    const sampleRow = datagridData[0] || {};
    const requiredColumns = ["SKU", "Adjustment", "Amount", "Free Item", "Freebies"];
    const missingColumns = requiredColumns.filter(col => !(col in sampleRow) && !(col.toLowerCase() in sampleRow));

    res.json({ success: true, totalRows: datagridData.length, sampleRow, columnsFound: Object.keys(sampleRow), requiredColumns, missingColumns, isValid: missingColumns.length === 0 });
  } catch (err) {
    console.error("❌ VALIDATE ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
