import express from "express";
import db from "../utils/database.js";

const router = express.Router();

// ==========================
// 1. GET DYNAMIC DATA - FIXED VERSION
// ==========================
router.get("/get-dynamic-display", async (req, res) => {
    console.log("🎯 GET DYNAMIC DISPLAY - FIXED VERSION");
    
    try {
        const { email, sheetname } = req.query;
        
        if (!email || !sheetname) {
            return res.status(400).json({
                success: false,
                message: "Required: email, sheetname"
            });
        }
        
        // STEP 1: GET COLUMN CONFIG
        const configQuery = `
            SELECT excelx, columnname, columntype
            FROM piacolset 
            WHERE sheetname = $1
            ORDER BY 
                CASE 
                    WHEN excelx ~ '^[A-Za-z]+$' THEN 
                        CASE 
                            WHEN LENGTH(excelx) = 1 THEN ASCII(UPPER(excelx)) - 64
                            WHEN excelx = 'AA' THEN 27
                            WHEN excelx = 'AB' THEN 28
                            WHEN excelx = 'AC' THEN 29
                            WHEN excelx = 'AD' THEN 30
                            WHEN excelx = 'AE' THEN 31
                            WHEN excelx = 'AF' THEN 32
                            WHEN excelx = 'AG' THEN 33
                            WHEN excelx = 'AH' THEN 34
                            WHEN excelx = 'AI' THEN 35
                            WHEN excelx = 'AJ' THEN 36
                            WHEN excelx = 'AK' THEN 37
                            WHEN excelx = 'AL' THEN 38
                            WHEN excelx = 'AM' THEN 39
                            WHEN excelx = 'AN' THEN 40
                            WHEN excelx = 'AO' THEN 41
                            WHEN excelx = 'AP' THEN 42
                            WHEN excelx = 'AQ' THEN 43
                            WHEN excelx = 'AR' THEN 44
                            WHEN excelx = 'AS' THEN 45
                            WHEN excelx = 'AT' THEN 46
                            WHEN excelx = 'AU' THEN 47
                            WHEN excelx = 'AV' THEN 48
                            WHEN excelx = 'AW' THEN 49
                            WHEN excelx = 'AX' THEN 50
                            WHEN excelx = 'AY' THEN 51
                            WHEN excelx = 'AZ' THEN 52
                            WHEN excelx = 'BA' THEN 53
                            WHEN excelx = 'BB' THEN 54
                            WHEN excelx = 'BC' THEN 55
                            WHEN excelx = 'BD' THEN 56
                            WHEN excelx = 'BE' THEN 57
                            WHEN excelx = 'BF' THEN 58
                            WHEN excelx = 'BG' THEN 59
                            WHEN excelx = 'BH' THEN 60
                            WHEN excelx = 'BI' THEN 61
                            WHEN excelx = 'BJ' THEN 62
                            WHEN excelx = 'BK' THEN 63
                            WHEN excelx = 'BL' THEN 64
                            WHEN excelx = 'BM' THEN 65
                            WHEN excelx = 'BN' THEN 66
                            WHEN excelx = 'BO' THEN 67
                            WHEN excelx = 'BP' THEN 68
                            WHEN excelx = 'BQ' THEN 69
                            WHEN excelx = 'BR' THEN 70
                            WHEN excelx = 'BS' THEN 71
                            WHEN excelx = 'BT' THEN 72
                            WHEN excelx = 'BU' THEN 73
                            WHEN excelx = 'BV' THEN 74
                            WHEN excelx = 'BW' THEN 75
                            WHEN excelx = 'BX' THEN 76
                            WHEN excelx = 'BY' THEN 77
                            WHEN excelx = 'BZ' THEN 78
                            ELSE 999
                        END
                    ELSE 999
                END
        `;
        
        const configResult = await db.query(configQuery, [sheetname]);
        
        if (configResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: `No column configuration found for sheet: ${sheetname}`
            });
        }
        
        const configs = configResult.rows;
        console.log(`📊 Found ${configs.length} columns in piacolset`);
        
        // DEBUG: Show column configuration
        console.log("🔍 Column Configuration:");
        configs.forEach((config, index) => {
            console.log(`${index + 1}. ${config.excelx} - ${config.columnname} (${config.columntype})`);
        });
        
        // STEP 2: GET DATA FROM PIACOLUMN
        // Validate and sanitize column names to prevent SQL injection
        const isValidColumnName = (col) => {
            // Only allow Excel column format: A-Z or AA-BZ (strict validation)
            return /^[A-Z]{1,2}$/i.test(col);
        };
        
        const columnNames = configs
            .map(c => c.excelx)
            .filter(col => isValidColumnName(col));
        
        if (columnNames.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid column names found"
            });
        }
        
        // Limit number of columns to prevent abuse
        if (columnNames.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Too many columns (max 100)"
            });
        }
        
        // Build dynamic SELECT clause with validated columns
        // Use parameterized column selection to prevent SQL injection
        const selectClause = columnNames.map(col => `p."${col}"`).join(', ');
        
        // Since column names are strictly validated with regex /^[A-Z]{1,2}$/i,
        // they can only contain A-Z letters (1-2 chars), making SQL injection impossible
        const dataQuery = `
            SELECT 
                p.promono,
                p.promotype,
                p.sheetname,
                p.useremail,
                ${selectClause}
            FROM piacolumn p
            WHERE p.sheetname = $1 
                AND p.useremail = $2
            ORDER BY p.id
            LIMIT 100
        `;
        
        console.log("📝 Executing data query with columns:", columnNames.length);
        
        const dataResult = await db.query(dataQuery, [sheetname, email]);
        
        if (dataResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: `No data found for sheet: ${sheetname} and email: ${email}`
            });
        }
        
        console.log(`✅ Retrieved ${dataResult.rows.length} rows`);
        
        // DEBUG: Show first row
        if (dataResult.rows.length > 0) {
            console.log("🔍 First row values:");
            const row = dataResult.rows[0];
            
            // Show important columns
            const importantCols = ['H', 'I', 'Q', 'R', 'S']; // Cost, Add on, Item Discount, Extended
            importantCols.forEach(col => {
                if (row[col] !== undefined) {
                    console.log(`  Column ${col}: "${row[col]}"`);
                }
            });
        }
        
        // STEP 3: PROCESS DATA - FIXED LOGIC
        const processedData = [];
        
        dataResult.rows.forEach((row, rowIndex) => {
            // Get base info
            const baseInfo = {
                PromoNo: row.promono || '',
                PromoType: row.promotype || '',
                SheetName: row.sheetname || '',
                _originalRow: rowIndex + 1
            };
            
            // Find SKU, Description, Brand, Cost, SRP
            let sku = '', description = '', brand = '', cost = '', srp = '';
            
            configs.forEach(config => {
                const colName = (config.columnname || '').toLowerCase();
                const value = row[config.excelx];
                
                if (colName.includes('sku')) sku = value || '';
                else if (colName.includes('description') || colName.includes('model')) description = value || '';
                else if (colName.includes('brand')) brand = value || '';
                else if (colName.includes('cost')) cost = value || '';
                else if (colName.includes('srp')) srp = value || '';
            });
            
            const productInfo = {
                SKU: sku,
                Description: description,
                Brand: brand,
                Cost: cost,
                SRP: srp
            };
            
            // Process ADD columns
            const addColumns = configs.filter(c => c.columntype?.toLowerCase() === 'add');
            console.log(`Row ${rowIndex + 1}: Found ${addColumns.length} ADD columns`);
            
            addColumns.forEach(addCol => {
                const amount = row[addCol.excelx];
                
                if (amount !== null && amount !== undefined && amount !== '' && amount !== '0') {
                    processedData.push({
                        ...baseInfo,
                        ...productInfo,
                        Adjustment: addCol.columnname,
                        Amount: String(amount),
                        FreeItem: '',
                        AdjustmentType: 'Add',
                        _adjustmentType: 'Add',
                        _id: `${rowIndex + 1}_ADD_${addCol.excelx}`,
                        _debug: {
                            excelColumn: addCol.excelx,
                            value: amount,
                            columnName: addCol.columnname
                        }
                    });
                }
            });
            
            // Process MINUS columns - FIXED!
            const minusColumns = configs.filter(c => c.columntype?.toLowerCase() === 'minus');
            console.log(`Row ${rowIndex + 1}: Found ${minusColumns.length} MINUS columns`);
            
            minusColumns.forEach(minusCol => {
                const columnName = (minusCol.columnname || '').toLowerCase();
                let amount = null;
                let adjustmentName = minusCol.columnname;
                
                // FIX: Kunin ang tamang value base sa column name!
                if (columnName.includes('item') && columnName.includes('discount')) {
                    // For "Item Discount", get value from column R
                    amount = row['R'] || row['r'];
                    adjustmentName = "Item Discount"; // Fix the name
                } else if (columnName.includes('add on') || columnName.includes('depletion')) {
                    // For "Add on depletion", get value from column I
                    amount = row['I'] || row['i'];
                    adjustmentName = "Add on depletion"; // Fix the name
                } else if (columnName.includes('extended') || columnName.includes('cash')) {
                    // For "Extended Cash Discount", get value from column S
                    amount = row['S'] || row['s'];
                    adjustmentName = "Extended Cash Discount"; // Fix the name
                } else {
                    // For other minus columns, use the original value
                    amount = row[minusCol.excelx];
                }
                
                console.log(`  MINUS: ${adjustmentName} = ${amount} (from col: ${minusCol.excelx})`);
                
                if (amount !== null && amount !== undefined && amount !== '' && amount !== '0') {
                    processedData.push({
                        ...baseInfo,
                        ...productInfo,
                        Adjustment: adjustmentName, // Use corrected name
                        Amount: String(amount),
                        FreeItem: '',
                        AdjustmentType: 'Minus',
                        _adjustmentType: 'Minus',
                        _id: `${rowIndex + 1}_MINUS_${minusCol.excelx}`,
                        _debug: {
                            excelColumn: minusCol.excelx,
                            value: amount,
                            columnName: adjustmentName
                        }
                    });
                }
            });
            
            // Process MOP columns
            const mopColumns = configs.filter(c => c.columntype?.toLowerCase() === 'mop');
            mopColumns.forEach(mopCol => {
                const value = row[mopCol.excelx];
                
                if (value !== null && value !== undefined && value !== '') {
                    processedData.push({
                        ...baseInfo,
                        ...productInfo,
                        Adjustment: 'MOP',
                        Amount: '',
                        FreeItem: String(value),
                        AdjustmentType: 'MOP',
                        _adjustmentType: 'MOP',
                        _id: `${rowIndex + 1}_MOP_${mopCol.excelx}`
                    });
                }
            });
            
            // Process EXP columns
            const expColumns = configs.filter(c => c.columntype?.toLowerCase() === 'exp');
            expColumns.forEach(expCol => {
                const value = row[expCol.excelx];
                
                if (value !== null && value !== undefined && value !== '') {
                    processedData.push({
                        ...baseInfo,
                        ...productInfo,
                        Adjustment: 'EXP',
                        Amount: '',
                        FreeItem: String(value),
                        AdjustmentType: 'EXP',
                        _adjustmentType: 'EXP',
                        _id: `${rowIndex + 1}_EXP_${expCol.excelx}`
                    });
                }
            });
            
            // If no adjustments, add base row
            if (addColumns.length === 0 && minusColumns.length === 0 && 
                mopColumns.length === 0 && expColumns.length === 0) {
                processedData.push({
                    ...baseInfo,
                    ...productInfo,
                    Adjustment: '',
                    Amount: '',
                    FreeItem: '',
                    AdjustmentType: 'Regular',
                    _id: `${rowIndex + 1}_REG`
                });
            }
        });
        
        console.log(`🔄 Processed ${processedData.length} adjustment rows`);
        
        // STEP 4: RETURN DATA
        const finalColumns = [
            { key: 'PromoNo', name: 'Promo No', width: 100 },
            { key: 'PromoType', name: 'Promo Type', width: 120 },
            { key: 'SKU', name: 'SKU', width: 120 },
            { key: 'Description', name: 'Description', width: 200 },
            { key: 'Brand', name: 'Brand', width: 150 },
            { key: 'Cost', name: 'Cost', width: 100 },
            { key: 'SRP', name: 'SRP', width: 100 },
            { key: 'Adjustment', name: 'Adjustment', width: 150 },
            { key: 'Amount', name: 'Amount', width: 120 },
            { key: 'FreeItem', name: 'Free Item', width: 200 },
            { key: 'AdjustmentType', name: 'Type', width: 80 }
        ];
        
        res.json({
            success: true,
            data: processedData,
            columns: finalColumns,
            metadata: {
                totalRows: processedData.length,
                originalRows: dataResult.rows.length,
                sheetname: sheetname,
                configColumns: configs.length
            }
        });
        
    } catch (error) {
        console.error("❌ GET DYNAMIC DISPLAY ERROR:", error.message);
        res.status(500).json({
            success: false,
            message: "Error: " + error.message
        });
    }
});

// ==========================
// 2. GET COLUMN CONFIG
// ==========================
router.get("/get-column-config", async (req, res) => {
    console.log("⚙️ GET COLUMN CONFIGURATION");
    
    try {
        const { sheetname } = req.query;
        
        if (!sheetname) {
            return res.status(400).json({
                success: false,
                message: "Sheetname is required"
            });
        }
        
        const query = `
            SELECT excelx, columnname, columntype
            FROM piacolset 
            WHERE sheetname = $1
            ORDER BY 
                CASE 
                    WHEN excelx ~ '^[A-Za-z]+$' THEN 
                        CASE 
                            WHEN LENGTH(excelx) = 1 THEN ASCII(UPPER(excelx)) - 64
                            WHEN excelx = 'AA' THEN 27
                            WHEN excelx = 'AB' THEN 28
                            WHEN excelx = 'AC' THEN 29
                            WHEN excelx = 'AD' THEN 30
                            WHEN excelx = 'AE' THEN 31
                            WHEN excelx = 'AF' THEN 32
                            WHEN excelx = 'AG' THEN 33
                            WHEN excelx = 'AH' THEN 34
                            WHEN excelx = 'AI' THEN 35
                            WHEN excelx = 'AJ' THEN 36
                            WHEN excelx = 'AK' THEN 37
                            WHEN excelx = 'AL' THEN 38
                            WHEN excelx = 'AM' THEN 39
                            WHEN excelx = 'AN' THEN 40
                            WHEN excelx = 'AO' THEN 41
                            WHEN excelx = 'AP' THEN 42
                            WHEN excelx = 'AQ' THEN 43
                            WHEN excelx = 'AR' THEN 44
                            WHEN excelx = 'AS' THEN 45
                            WHEN excelx = 'AT' THEN 46
                            WHEN excelx = 'AU' THEN 47
                            WHEN excelx = 'AV' THEN 48
                            WHEN excelx = 'AW' THEN 49
                            WHEN excelx = 'AX' THEN 50
                            WHEN excelx = 'AY' THEN 51
                            WHEN excelx = 'AZ' THEN 52
                            WHEN excelx = 'BA' THEN 53
                            WHEN excelx = 'BB' THEN 54
                            WHEN excelx = 'BC' THEN 55
                            WHEN excelx = 'BD' THEN 56
                            WHEN excelx = 'BE' THEN 57
                            WHEN excelx = 'BF' THEN 58
                            WHEN excelx = 'BG' THEN 59
                            WHEN excelx = 'BH' THEN 60
                            WHEN excelx = 'BI' THEN 61
                            WHEN excelx = 'BJ' THEN 62
                            WHEN excelx = 'BK' THEN 63
                            WHEN excelx = 'BL' THEN 64
                            WHEN excelx = 'BM' THEN 65
                            WHEN excelx = 'BN' THEN 66
                            WHEN excelx = 'BO' THEN 67
                            WHEN excelx = 'BP' THEN 68
                            WHEN excelx = 'BQ' THEN 69
                            WHEN excelx = 'BR' THEN 70
                            WHEN excelx = 'BS' THEN 71
                            WHEN excelx = 'BT' THEN 72
                            WHEN excelx = 'BU' THEN 73
                            WHEN excelx = 'BV' THEN 74
                            WHEN excelx = 'BW' THEN 75
                            WHEN excelx = 'BX' THEN 76
                            WHEN excelx = 'BY' THEN 77
                            WHEN excelx = 'BZ' THEN 78
                            ELSE 999
                        END
                    ELSE 999
                END
        `;
        
        const result = await db.query(query, [sheetname]);
        
        console.log(`📊 Found ${result.rows.length} columns for sheet: ${sheetname}`);
        
        res.json({
            success: true,
            columns: result.rows,
            count: result.rows.length
        });
        
    } catch (error) {
        console.error("❌ GET COLUMN CONFIG ERROR:", error.message);
        res.status(500).json({
            success: false,
            message: "Error: " + error.message
        });
    }
});

// ==========================
// 3. TEST ENDPOINT
// ==========================
router.get("/test", async (req, res) => {
    console.log("🧪 TEST PIA-DISPLAY");
    
    res.json({
        success: true,
        message: "PIA Display Backend (FIXED MINUS COLUMNS) is running",
        version: "4.0 - Fixed Minus Column Logic",
        fixes: [
            "✅ MINUS columns now get correct values:",
            "   • Item Discount → value from column R (not H)",
            "   • Add on depletion → value from column I",
            "   • Extended Cash Discount → value from column S",
            "✅ Adjustment names corrected",
            "✅ Backend provides correct discount values"
        ]
    });
});

export default router;