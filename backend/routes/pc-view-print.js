// backend/routes/pc-view-print.js - FINAL CORRECTED VERSION
import express from "express";
import db from "../utils/database.js";

const router = express.Router();

// API: Get product tag print data
router.get('/product-tag-print', async (req, res) => {
  console.log('🏷️ GET /api/pc-view/print/product-tag-print');
  
  try {
    const { c9, promono, promotype, sheetname } = req.query;
    
    console.log('📋 Parameters:', { c9, promono, promotype, sheetname });

    if (!c9 && !promono && !promotype && !sheetname) {
      return res.status(400).json({
        success: false,
        message: 'Missing product identifier.'
      });
    }

    // STEP 1: GET PRODUCT FROM PIAMAINTBL
    const productQuery = `
      SELECT c9, c10, c11, c13, c222, promono, promotype, sheetname, freedisplay
      FROM piamaintbl
      WHERE (c9 = $1 OR $1 IS NULL OR $1 = '')
        AND (promono = $2 OR $2 IS NULL OR $2 = '')
        AND (promotype = $3 OR $3 IS NULL OR $3 = '')
        AND (sheetname = $4 OR $4 IS NULL OR $4 = '')
      LIMIT 1
    `;

    const productResult = await db.query(productQuery, [c9, promono, promotype, sheetname]);

    if (productResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
        providedFilters: { c9, promono, promotype, sheetname }
      });
    }

    const product = productResult.rows[0];
    const c13 = Number(product.c13) || 0;

    console.log('✅ Product found:', {
      c9: product.c9,
      c13: c13,
      c10: product.c10,
      c11: product.c11
    });

    // STEP 2: GET PROMO COMPUTATION RECORDS - SAME AS BEFORE
    const promoQuery = `
      SELECT noy, calcx
      FROM pianumbering
      WHERE mopx = '1'
        AND unittime = 'second(s)'
        AND (calcx = 'Minus' OR calcx = 'Add')
    `;
    
    // STEP 3: GET INSTALLMENT COMPUTATION RECORDS - SAME AS BEFORE
    const installmentQuery = `
      SELECT noy, calcx, mopx, unittime
      FROM pianumbering
      WHERE unittime = 'month(s)'
        AND (calcx = 'Minus' OR calcx = 'Add')
      ORDER BY CAST(mopx AS INTEGER) DESC
    `;
    
    // Execute both queries
    const [promoResult, installmentResult] = await Promise.all([
      db.query(promoQuery, []),
      db.query(installmentQuery, [])
    ]);

    console.log(`📊 Found ${promoResult.rows.length} promo computation records`);
    console.log(`📊 Found ${installmentResult.rows.length} installment computation records`);
    
    if (promoResult.rows.length > 0) {
      console.log('📝 Promo records:', promoResult.rows);
    }

    // STEP 4: COLLECT ALL COLUMN NAMES NEEDED
    const allColumnNames = new Set();
    
    // Add column names from promo records
    promoResult.rows.forEach(record => {
      if (record.noy) allColumnNames.add(record.noy);
    });
    
    // Add column names from installment records
    installmentResult.rows.forEach(record => {
      if (record.noy) allColumnNames.add(record.noy);
    });
    
    const columnArray = Array.from(allColumnNames);
    console.log('📝 Columns needed from piamaintbl:', columnArray);

    // STEP 5: FETCH COLUMN VALUES FROM PIAMAINTBL
    const columnValues = {};
    
    if (columnArray.length > 0) {
      // Build dynamic query
      const columnsList = columnArray.join(', ');
      const dynamicQuery = `
        SELECT ${columnsList}
        FROM piamaintbl
        WHERE c9 = $1
        LIMIT 1
      `;
      
      try {
        const dynamicResult = await db.query(dynamicQuery, [product.c9]);
        
        if (dynamicResult.rows.length > 0) {
          const row = dynamicResult.rows[0];
          
          // Store all column values
          columnArray.forEach(colName => {
            columnValues[colName] = Number(row[colName]) || 0;
          });
          
          console.log('✅ Column values fetched:', columnValues);
        } else {
          console.log('⚠️ No data found for dynamic columns');
          columnArray.forEach(colName => {
            columnValues[colName] = 0;
          });
        }
      } catch (error) {
        console.log('⚠️ Error fetching dynamic columns:', error.message);
        columnArray.forEach(colName => {
          columnValues[colName] = 0;
        });
      }
    }

    // STEP 6: CALCULATE PROMO TOTALS - SAME AS BEFORE
    let promoMinusTotal = 0;
    let promoAddTotal = 0;
    
    promoResult.rows.forEach(record => {
      const columnName = record.noy;
      const columnValue = columnValues[columnName] || 0;
      const calcx = String(record.calcx).trim();
      
      console.log(`   Promo: ${columnName} = ${columnValue} (${calcx})`);
      
      if (calcx === 'Minus') {
        promoMinusTotal += columnValue;
      } else if (calcx === 'Add') {
        promoAddTotal += columnValue;
      }
    });

    // STEP 7: DYNAMIC INSTALLMENT CALCULATION - FIND HIGHEST MOPX WITH VALUES
    let highestMopx = 12; // Default
    let installmentMinusTotal = 0;
    let installmentAddTotal = 0;
    
    if (installmentResult.rows.length > 0) {
      // Group installment records by mopx
      const mopxGroups = {};
      
      installmentResult.rows.forEach(record => {
        const mopx = parseInt(record.mopx) || 0;
        if (!mopxGroups[mopx]) {
          mopxGroups[mopx] = [];
        }
        mopxGroups[mopx].push(record);
      });
      
      // Find which mopx group has values in piamaintbl
      const mopxWithValues = [];
      
      Object.keys(mopxGroups).forEach(mopxKey => {
        const mopx = parseInt(mopxKey);
        const records = mopxGroups[mopx];
        
        let hasValues = false;
        
        // Check if any record in this mopx group has value > 0
        records.forEach(record => {
          const columnName = record.noy;
          const value = columnValues[columnName] || 0;
          if (value > 0) {
            hasValues = true;
          }
        });
        
        if (hasValues) {
          mopxWithValues.push(mopx);
        }
      });
      
      console.log(`📊 Mopx with values: ${mopxWithValues.join(', ')}`);
      
      if (mopxWithValues.length > 0) {
        // Get the highest mopx that has values
        highestMopx = Math.max(...mopxWithValues);
        console.log(`🎯 Highest mopx with values: ${highestMopx} months`);
        
        // Calculate totals for the highest mopx only
        const highestMopxRecords = mopxGroups[highestMopx] || [];
        
        highestMopxRecords.forEach(record => {
          const columnName = record.noy;
          const columnValue = columnValues[columnName] || 0;
          const calcx = String(record.calcx).trim();
          
          console.log(`   Installment: ${columnName} = ${columnValue} (${calcx}) for ${record.mopx} months`);
          
          if (calcx === 'Minus') {
            installmentMinusTotal += columnValue;
          } else if (calcx === 'Add') {
            installmentAddTotal += columnValue;
          }
        });
      } else {
        // No installment records with values, use default 12 months
        console.log('⚠️ No installment records with values, using default 12 months');
        
        // Still calculate for default 12 months if records exist
        const defaultRecords = installmentResult.rows.filter(record => 
          parseInt(record.mopx) === 12
        );
        
        defaultRecords.forEach(record => {
          const columnName = record.noy;
          const columnValue = columnValues[columnName] || 0;
          const calcx = String(record.calcx).trim();
          
          console.log(`   Default: ${columnName} = ${columnValue} (${calcx}) for 12 months`);
          
          if (calcx === 'Minus') {
            installmentMinusTotal += columnValue;
          } else if (calcx === 'Add') {
            installmentAddTotal += columnValue;
          }
        });
      }
    }

    console.log('📈 Totals:', {
      c13,
      promoMinusTotal,
      promoAddTotal,
      installmentMinusTotal,
      installmentAddTotal,
      highestMopx
    });

    // STEP 8: FINAL CALCULATIONS
    const promoPrice = c13 - promoMinusTotal + promoAddTotal;
    const installmentBase = c13 - installmentMinusTotal + installmentAddTotal;
    const installment = highestMopx > 0 ? installmentBase / highestMopx : 0;

    console.log('🧮 Final:', {
      promoPrice,
      installment,
      months: highestMopx
    });

    // STEP 9: PREPARE RESPONSE
    const freeItem = product.freedisplay && product.freedisplay.trim() !== '' 
      ? product.freedisplay.trim() 
      : "None";
    
    const specs = product.c222 ? product.c222.split('\n').filter(s => s.trim()) : [];

    const formatCurrency = (value) => {
      return value.toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    };

    const response = {
      success: true,
      data: {
        c9: product.c9 || '',
        c10: product.c10 || '',
        c11: product.c11 || '',
        c13: c13,
        c222: product.c222 || '',
        promono: product.promono,
        promotype: product.promotype,
        sheetname: product.sheetname,
        freedisplay: product.freedisplay || '',
        
        promoPrice: promoPrice,
        installment: installment,
        months: highestMopx,
        specs: specs,
        freeItem: freeItem,
        
        // NEW: For dynamic installment term display
        computedInstallmentTerm: `${highestMopx} Months`,
        
        srpFormatted: formatCurrency(c13),
        promoPriceFormatted: formatCurrency(promoPrice),
        installmentFormatted: formatCurrency(installment),
        
        _computationDetails: {
          c13: c13,
          columnValues: columnValues,
          promoMinusTotal: promoMinusTotal,
          promoAddTotal: promoAddTotal,
          installmentMinusTotal: installmentMinusTotal,
          installmentAddTotal: installmentAddTotal,
          highestMopx: highestMopx,
          totalPromoRecords: promoResult.rows.length,
          totalInstallmentRecords: installmentResult.rows.length,
          formula: 'c13 - Σ(Minus column values) + Σ(Add column values)'
        }
      },
      metadata: {
        generatedAt: new Date().toISOString(),
        source: 'piamaintbl + pianumbering',
        computationMethod: 'Uses piamaintbl column values referenced by pianumbering.noy'
      }
    };

    console.log('✅ Print data ready for:', product.c11, product.c10);
    res.json(response);

  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'PC View Print API ✅',
    timestamp: new Date().toISOString(),
    endpoint: '/api/pc-view/print/product-tag-print',
    note: 'Dynamic installment term based on mopx with values'
  });
});

export default router;