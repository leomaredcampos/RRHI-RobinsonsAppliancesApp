import express from "express";
import db from "../utils/database.js";
import { sendPromoDetailsEmail } from "../utils/email.js"; // Added email function

const router = express.Router();

// ===== HELPER FUNCTIONS =====
const safeStringValue = (value, defaultValue = "") => {
    if (value === undefined || value === null) return defaultValue;
    if (typeof value !== 'string' && typeof value !== 'number') return defaultValue;
    const str = value.toString().trim();
    return str === "" ? defaultValue : str;
};

const safeNumericValue = (value) => {
    if (value === undefined || value === null) return 0;
    if (typeof value !== 'string' && typeof value !== 'number') return 0;
    const strValue = value.toString().trim();
    if (strValue === "" || strValue === "-" || strValue === ".") return 0;
    const cleanStr = strValue.replace(/,/g, '');
    const num = parseFloat(cleanStr);
    return isNaN(num) ? 0 : num;
};

// ===== GET ALL NOX VALUES FROM PIANUMBERING =====
const getAllNoxValues = async () => {
    try {
        const query = `SELECT DISTINCT nox FROM pianumbering WHERE nox IS NOT NULL ORDER BY nox`;
        const result = await db.query(query);
        return result.rows.map(row => row.nox);
    } catch (error) {
        console.error("❌ Error getting NOX values:", error.message);
        return [];
    }
};

// ===== DUPLICATE CHECK FUNCTION FOR PIAMAINTBL =====
const checkDuplicateActiveEntry = async (transactionData) => {
    try {
        const checkQuery = `
            SELECT id, statusx 
            FROM piamaintbl 
            WHERE c9 = $1 
            AND promotype = $2 
            AND promono = $3 
            AND c215 = $4 
            AND c227 = $5 
            AND c220 = $6 
            AND c238 = $7
            AND writemade != 'deleted'
            LIMIT 1
        `;
        
        const result = await db.query(checkQuery, [
            transactionData.c9 || "",
            transactionData.promotype || "",
            transactionData.promono || 0,
            transactionData.c215 || "",
            transactionData.c227 || "",
            transactionData.c220 || "",
            transactionData.c238 || ""
        ]);
        
        return {
            isDuplicate: result.rows.length > 0,
            duplicateId: result.rows[0]?.id,
            duplicateStatus: result.rows[0]?.statusx
        };
    } catch (error) {
        console.error("❌ Duplicate check error:", error.message);
        return { isDuplicate: false, error: error.message };
    }
};

// ===== DUPLICATE CHECK FUNCTION FOR PIASTORECODE (INCLUDING PROMOTYPE) =====
const checkDuplicateStoreCode = async (storeData) => {
    try {
        const { storeCode, promoNo, sheetname, promotype } = storeData;
        
        // WITH PROMOTYPE - PAREHONG storecode, promono, sheetname, AT promotype
        // EXCLUDE DELETED RECORDS
        const checkQuery = `
            SELECT id 
            FROM piastorecode 
            WHERE storecode = $1 
            AND promono = $2 
            AND sheetname = $3
            AND promotype = $4
            AND (writemade IS NULL OR writemade != 'deleted')
            LIMIT 1
        `;
        
        const result = await db.query(checkQuery, [
            storeCode,
            parseInt(promoNo),
            sheetname,
            promotype
        ]);
        
        return {
            isDuplicate: result.rows.length > 0,
            duplicateId: result.rows[0]?.id
        };
    } catch (error) {
        console.error("❌ Store code duplicate check error:", error.message);
        return { isDuplicate: false, error: error.message };
    }
};

// ==========================
// INSERT DATA TO PIAMAINTBL TABLE
// ==========================
router.post("/insert-pia-data", async (req, res) => {
    console.log("💾 INSERT PIA DATA TO PIAMAINTBL");
    
    try {
        const { 
            email: userEmail,
            sheetname,
            datagridData,
            promoNo, 
            promoType, 
            storeCodes, 
            startDate, 
            endDate,
            categoryx,
            isAdmin
        } = req.body;
        
        // ===== VALIDATION =====
        if (!userEmail) {
            return res.status(400).json({
                success: false,
                message: "❌ User email is required (from login)"
            });
        }
        
        if (!sheetname) {
            return res.status(400).json({
                success: false,
                message: "❌ Sheetname is required (select from combo box)"
            });
        }
        
        if (!datagridData || !Array.isArray(datagridData)) {
            return res.status(400).json({
                success: false,
                message: "❌ datagridData is required"
            });
        }
        
        if (!promoNo || !promoType || !startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: "❌ Required: promoNo, promoType, startDate, endDate"
            });
        }
        
        // ===== GET NOX VALUES =====
        const allNoxValues = await getAllNoxValues();
        if (allNoxValues.length === 0) {
            return res.status(500).json({
                success: false,
                message: "❌ No NOX values found in pianumbering table"
            });
        }
        
        console.log('📊 Found NOX values:', allNoxValues.length);
        console.log('📝 User Email stored in writeremail column');
        console.log('📝 Sheetname stored in sheetname column (for piamaintbl & piastorecode)');
        
        const insertedRows = [];
        const duplicateRows = [];
        const errors = [];
        let totalInserted = 0;
        let totalDuplicates = 0;
        
        // ===== PROCESS EACH ROW =====
        for (const rowData of datagridData) {
            try {
                // ===== BUILD TRANSACTION DATA =====
                const transactionData = {
                    promono: String(promoNo || 0),  // Convert to string for character varying column
                    promotype: promoType,
                    writeremail: userEmail,
                    sheetname: sheetname || "",
                    writemade: isAdmin ? "deleted" : "insertion",
                    statusx: "active",
                    datemade: new Date(),
                    startdate: startDate,
                    enddate: endDate,
                    c4000: safeStringValue(categoryx || "", ""),
                    c9: safeStringValue(rowData.NOX_9 || "", ""),
                    c215: safeStringValue(rowData.NOX_215 || "", ""),
                    c227: safeStringValue(rowData.NOX_227 || "", ""),
                    c220: safeStringValue(rowData.NOX_220 || "", ""),
                    c238: safeStringValue(rowData.NOX_238 || "", "")
                };
                
                // ===== DYNAMIC NOX MAPPING =====
                for (const noxValue of allNoxValues) {
                    const noxKey = `NOX_${noxValue}`;
                    const columnName = `c${noxValue}`;
                    
                    if (rowData[noxKey] !== undefined) {
                        const value = safeStringValue(rowData[noxKey], "");
                        transactionData[columnName] = value;
                        
                        // Log if value is "GAD" to find which column
                        if (value === "GAD") {
                            console.log(`⚠️ GAD found in column ${columnName} (NOX ${noxValue})`);
                        }
                    }
                }
                
                // ===== DUPLICATE CHECKING =====
                const duplicateCheck = await checkDuplicateActiveEntry(transactionData);
                
                if (duplicateCheck.isDuplicate) {
                    duplicateRows.push({
                        sku: transactionData.c9,
                        adjustment: transactionData.c220,
                        c238: transactionData.c238,
                        sheetname: sheetname,
                        userEmail: userEmail,
                        duplicateId: duplicateCheck.duplicateId,
                        message: `Duplicate found (ID: ${duplicateCheck.duplicateId})`,
                        success: false
                    });
                    
                    totalDuplicates++;
                    continue;
                }
                
                // ===== INSERT =====
                const columns = Object.keys(transactionData);
                const values = Object.values(transactionData);
                
                if (columns.length === 0) continue;
                
                const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ');
                
                const insertQuery = `
                    INSERT INTO piamaintbl (${columns.join(', ')})
                    VALUES (${placeholders})
                    RETURNING id
                `;
                
                try {
                    const result = await db.query(insertQuery, values);
                    
                    totalInserted++;
                    insertedRows.push({
                        id: result.rows[0]?.id,
                        sku: transactionData.c9,
                        adjustment: transactionData.c220,
                        c238: transactionData.c238,
                        sheetname: sheetname,
                        userEmail: userEmail,
                        success: true
                    });
                } catch (insertError) {
                    console.error(`❌ INSERT FAILED:`, insertError.message);
                    console.error(`❌ Columns:`, columns);
                    console.error(`❌ Values:`, values);
                    console.error(`❌ Query:`, insertQuery);
                    throw insertError;
                }
                
            } catch (rowError) {
                console.error(`❌ Row error:`, rowError.message);
                errors.push({
                    error: rowError.message,
                    sheetname: sheetname,
                    userEmail: userEmail,
                    success: false
                });
            }
        }
        
        // ===== ALSO INSERT STORE CODES TO PIASTORECODE =====
        let storeCodesInserted = 0;
        let storeCodesSkipped = 0;  // Renamed from updated to skipped
        let storeCodesDuplicates = 0;
        let storeCodesErrors = 0;
        const insertedStoreCodes = []; // <--- NEW: collect inserted store codes
        
        if (storeCodes && Array.isArray(storeCodes) && storeCodes.length > 0) {
            try {
                const storePromises = storeCodes.map(async (storeCode) => {
                    try {
                        // DUPLICATE CHECK WITH SHEETNAME AND PROMOTYPE
                        const storeDuplicateCheck = await checkDuplicateStoreCode({
                            storeCode: storeCode,
                            promoNo: promoNo,
                            sheetname: sheetname,
                            promotype: promoType   // <<< PASS PROMOTYPE
                        });
                        
                        if (storeDuplicateCheck.isDuplicate) {
                            console.log('⏭️ Store code already exists, skipping...');
                            storeCodesDuplicates++;
                            // Do nothing – skip insertion/update
                        } else {
                            // INSERT NEW STORE CODE
                            const insertQuery = `
                                INSERT INTO piastorecode (storecode, promono, promotype, sheetname, writemade)
                                VALUES ($1, $2, $3, $4, $5)
                            `;
                            
                            await db.query(insertQuery, [
                                storeCode,
                                parseInt(promoNo),
                                promoType,
                                sheetname,
                                isAdmin ? 'deleted' : null
                            ]);
                            
                            storeCodesInserted++;
                            insertedStoreCodes.push(storeCode); // <--- NEW: record inserted code
                        }
                    } catch (storeError) {
                        console.error('❌ Store code error:', storeError.message);
                        storeCodesErrors++;
                    }
                });
                
                await Promise.all(storePromises);
                
                console.log('🏬 Store codes processing complete');
                console.log('   • Inserted:', storeCodesInserted);
                console.log('   • Skipped (duplicate):', storeCodesDuplicates);
                console.log('   • Errors:', storeCodesErrors);
                
            } catch (storeBatchError) {
                console.error("❌ Store codes batch error:", storeBatchError.message);
            }
        }
        
        // ===== FETCH UNIQUE STORE EMAILS FROM ACCESSTBL (deptx = 'Store' only) =====
        let storeEmails = [];
        if (storeCodes && storeCodes.length > 0) {
            try {
                const placeholders = storeCodes.map((_, idx) => `$${idx + 1}`).join(',');
                const emailQuery = `
                    SELECT DISTINCT "EmailAddress" 
                    FROM accesstbl 
                    WHERE "StoreCode" IN (${placeholders})
                    AND deptx = 'Store'
                    AND "EmailAddress" IS NOT NULL
                    AND "EmailAddress" != ''
                `;
                const emailResult = await db.query(emailQuery, storeCodes);
                storeEmails = emailResult.rows.map(row => row.EmailAddress).filter(email => email);
                console.log('📧 Found unique email(s) from accesstbl (deptx = Store):', storeEmails.length);
            } catch (emailError) {
                console.error("❌ Error fetching store emails:", emailError.message);
            }
        }
        
        // ===== RESPONSE =====
        const response = {
            success: true,
            message: `Insertion complete`,
            summary: {
                totalAttempted: datagridData.length,
                inserted: totalInserted,
                duplicatesSkipped: totalDuplicates,
                errors: errors.length,
                noxColumnsMapped: allNoxValues.length,
                storeCodes: {
                    total: storeCodes ? storeCodes.length : 0,
                    inserted: storeCodesInserted,
                    skipped: storeCodesDuplicates,
                    errors: storeCodesErrors
                },
                userEmail: userEmail,
                sheetname: sheetname
            },
            insertedRows: insertedRows.slice(0, 10),
            duplicateRows: duplicateRows.slice(0, 10),
            errors: errors.length > 0 ? errors.slice(0, 5) : []
        };
        
        console.log('🎯 INSERTION COMPLETE - inserted:', totalInserted, 'duplicates:', totalDuplicates);
        console.log('📌 User and Sheet info recorded');
        
        // ===== EMAIL NOTIFICATION (SKIP IF ADMIN UPLOAD) =====
        if (!isAdmin) {
            const safePromoNo = safeStringValue(promoNo);
            const safePromoType = safeStringValue(promoType);
            const safeUserEmail = "RA-SEWIFlow.administrator@robinsonsappliances.com.ph";
            const safeSheetname = safeStringValue(sheetname);
            
            const allEmails = [userEmail, ...storeEmails].filter(email => email);
            const uniqueEmails = [...new Set(allEmails)];
            let emailSubject = uniqueEmails.length > 0 ? uniqueEmails.join(';') : 'No emails found';
            
            console.log('📧 Email subject (user + store emails):', emailSubject);
            console.log('📧 Email recipient (fixed):', safeUserEmail);
            
            sendPromoDetailsEmail(
                safeUserEmail, 
                safePromoNo, 
                safePromoType, 
                safeSheetname, 
                emailSubject,
                startDate,
                endDate
            )
                .then(() => console.log('📧 Email sent successfully'))
                .catch(err => console.error("❌ Email send failed:", err.message));
        } else {
            console.log('⏭️ Admin upload - skipping email notification');
        }
        
        res.json(response);
        
    } catch (error) {
        console.error("❌ INSERT ERROR:", error.message);
        res.status(500).json({
            success: false,
            message: "Server error: " + error.message
        });
    }
});

// ==========================
// INSERT STORE CODES (STANDALONE)
// ==========================
router.post("/insert-store-codes", async (req, res) => {
    console.log("🏬 INSERT STORE CODES TO PIASTORECODE");
    
    try {
        const { 
            promoNo, 
            promoType, 
            storeCodes,
            email: userEmail,
            sheetname,
            isAdmin
        } = req.body;
        
        if (!promoNo || !promoType || !storeCodes || !Array.isArray(storeCodes)) {
            return res.status(400).json({
                success: false,
                message: "Required: promoNo, promoType, storeCodes"
            });
        }
        
        if (!sheetname) {
            return res.status(400).json({
                success: false,
                message: "Sheetname is required for store codes"
            });
        }
        
        console.log('👤 Inserting store codes');
        console.log('📝 Sheetname provided');
        console.log('🔍 Duplicate check: storecode + promono + sheetname + promotype');
        
        const inserted = [];
        const skipped = [];
        const errors = [];
        
        for (const storeCode of storeCodes) {
            try {
                // DUPLICATE CHECK WITH PROMOTYPE
                const duplicateCheck = await checkDuplicateStoreCode({
                    storeCode: storeCode,
                    promoNo: promoNo,
                    sheetname: sheetname,
                    promotype: promoType
                });
                
                if (duplicateCheck.isDuplicate) {
                    console.log('⏭️ Store code already exists with same promotype for sheetname, skipping...');
                    skipped.push({ 
                        storeCode, 
                        reason: 'Duplicate (storecode + promono + sheetname + promotype)',
                        sheetname: sheetname,
                        userEmail: userEmail || null
                    });
                } else {
                    // INSERT NEW
                    const insertQuery = `
                        INSERT INTO piastorecode (storecode, promono, promotype, sheetname, writemade)
                        VALUES ($1, $2, $3, $4, $5)
                    `;
                    
                    await db.query(insertQuery, [
                        storeCode,
                        parseInt(promoNo),
                        promoType,
                        sheetname,
                        isAdmin ? 'deleted' : null
                    ]);
                    
                    inserted.push({ 
                        storeCode, 
                        action: 'inserted',
                        sheetname: sheetname,
                        userEmail: userEmail || null
                    });
                }
                
            } catch (storeError) {
                console.error('❌ Store code error:', storeError.message);
                errors.push({ 
                    storeCode, 
                    error: storeError.message,
                    sheetname: sheetname,
                    userEmail: userEmail || null
                });
            }
        }
        
        const response = {
            success: true,
            message: `Processed ${inserted.length + skipped.length} store codes`,
            summary: {
                inserted: inserted.length,
                skipped: skipped.length,
                errors: errors.length,
                sheetname: sheetname,
                userEmail: userEmail || null
            },
            duplicateCheckCondition: "storecode + promono + sheetname + promotype",
            inserted: inserted,
            skipped: skipped,
            errors: errors.length > 0 ? errors : undefined
        };
        
        console.log('✅ Store codes processed with promotype condition');
        console.log('   • Inserted:', inserted.length);
        console.log('   • Skipped (duplicate):', skipped.length);
        
        res.json(response);
        
    } catch (error) {
        console.error("❌ INSERT STORE CODES ERROR:", error.message);
        res.status(500).json({
            success: false,
            message: "Error inserting store codes"
        });
    }
});

// ==========================
// GET TRANSACTIONS
// ==========================
router.get("/get-transactions", async (req, res) => {
    try {
        const { 
            promoNo, 
            storeCode, 
            startDate, 
            endDate, 
            userEmail,
            sheetname,
            limit = 100 
        } = req.query;
        
        let query = `SELECT * FROM piamaintbl WHERE 1=1`;
        const params = [];
        let paramCount = 1;
        
        if (promoNo) {
            query += ` AND promono = $${paramCount}`;
            params.push(parseInt(promoNo));
            paramCount++;
        }
        
        if (userEmail) {
            query += ` AND writeremail = $${paramCount}`;
            params.push(userEmail);
            paramCount++;
        }
        
        if (sheetname) {
            query += ` AND sheetname = $${paramCount}`;
            params.push(sheetname);
            paramCount++;
        }
        
        if (startDate) {
            query += ` AND startdate >= $${paramCount}`;
            params.push(startDate);
            paramCount++;
        }
        
        if (endDate) {
            query += ` AND enddate <= $${paramCount}`;
            params.push(endDate);
            paramCount++;
        }
        
        query += ` ORDER BY id DESC LIMIT $${paramCount}`;
        params.push(parseInt(limit));
        
        const result = await db.query(query, params);
        
        const summary = {
            total: result.rows.length,
            byUserEmail: {},
            bySheetname: {}
        };
        
        if (result.rows.length > 0) {
            const userEmailCount = {};
            const sheetnameCount = {};
            
            result.rows.forEach(row => {
                const email = row.writeremail;
                const sheet = row.sheetname;
                
                userEmailCount[email] = (userEmailCount[email] || 0) + 1;
                sheetnameCount[sheet] = (sheetnameCount[sheet] || 0) + 1;
            });
            
            summary.byUserEmail = userEmailCount;
            summary.bySheetname = sheetnameCount;
        }
        
        res.json({
            success: true,
            count: result.rows.length,
            summary: summary,
            transactions: result.rows
        });
        
    } catch (error) {
        console.error("❌ GET TRANSACTIONS ERROR:", error.message);
        res.status(500).json({
            success: false,
            message: "Error retrieving transactions"
        });
    }
});

// ==========================
// DELETE TRANSACTIONS
// ==========================
router.delete("/delete-transactions", async (req, res) => {
    try {
        const { 
            promoNo, 
            sheetname,
            userEmail
        } = req.body;
        
        if (!promoNo && !sheetname) {
            return res.status(400).json({
                success: false,
                message: "Need either promoNo or sheetname"
            });
        }
        
        console.log('🗑️ Delete initiated by user');
        
        let query = `DELETE FROM piamaintbl WHERE `;
        const params = [];
        let conditions = [];
        
        if (promoNo) {
            conditions.push(`promono = $${conditions.length + 1}`);
            params.push(parseInt(promoNo));
        }
        
        if (sheetname) {
            conditions.push(`sheetname = $${conditions.length + 1}`);
            params.push(sheetname);
        }
        
        query += conditions.join(' AND ');
        
        const countQuery = `SELECT COUNT(*) FROM piamaintbl WHERE ${conditions.join(' AND ')}`;
        const countResult = await db.query(countQuery, params);
        const beforeCount = parseInt(countResult.rows[0].count);
        
        const result = await db.query(query, params);
        
        console.log('🗑️ Deleted records:', result.rowCount);
        if (userEmail) console.log('👤 Deleted by user');
        if (sheetname) console.log('📝 Sheetname provided');
        
        res.json({
            success: true,
            message: `Deleted ${result.rowCount} transactions`,
            deletedCount: result.rowCount,
            deletedBy: userEmail || null,
            sheetname: sheetname || null,
            beforeCount: beforeCount
        });
        
    } catch (error) {
        console.error("❌ DELETE TRANSACTIONS ERROR:", error.message);
        res.status(500).json({
            success: false,
            message: "Error deleting transactions"
        });
    }
});

// ==========================
// GET ALL SHEETNAMES
// ==========================
router.get("/get-sheetnames", async (req, res) => {
    try {
        const query = `
            SELECT DISTINCT sheetname 
            FROM piamaintbl 
            WHERE sheetname IS NOT NULL AND sheetname != ''
            UNION
            SELECT DISTINCT sheetname 
            FROM piastorecode 
            WHERE sheetname IS NOT NULL AND sheetname != ''
            ORDER BY sheetname
        `;
        
        const result = await db.query(query);
        const sheetnames = result.rows.map(row => row.sheetname);
        
        res.json({
            success: true,
            count: sheetnames.length,
            sheetnames: sheetnames
        });
        
    } catch (error) {
        console.error("❌ GET SHEETNAMES ERROR:", error.message);
        res.status(500).json({
            success: false,
            message: "Error retrieving sheetnames"
        });
    }
});

// ==========================
// GET ALL USER EMAILS
// ==========================
router.get("/get-user-emails", async (req, res) => {
    try {
        const query = `
            SELECT DISTINCT writeremail 
            FROM piamaintbl 
            WHERE writeremail IS NOT NULL AND writeremail != ''
            ORDER BY writeremail
        `;
        
        const result = await db.query(query);
        const emails = result.rows.map(row => row.writeremail);
        
        res.json({
            success: true,
            count: emails.length,
            userEmails: emails
        });
        
    } catch (error) {
        console.error("❌ GET USER EMAILS ERROR:", error.message);
        res.status(500).json({
            success: false,
            message: "Error retrieving user emails"
        });
    }
});

// ==========================
// GET STORE CODES BY SHEETNAME
// ==========================
router.get("/get-store-codes-by-sheetname", async (req, res) => {
    try {
        const { sheetname } = req.query;
        
        if (!sheetname) {
            return res.status(400).json({
                success: false,
                message: "Sheetname parameter is required"
            });
        }
        
        const query = `
            SELECT storecode, promono, promotype, sheetname
            FROM piastorecode 
            WHERE sheetname = $1
            ORDER BY storecode
        `;
        
        const result = await db.query(query, [sheetname]);
        
        res.json({
            success: true,
            count: result.rows.length,
            sheetname: sheetname,
            storeCodes: result.rows
        });
        
    } catch (error) {
        console.error("❌ GET STORE CODES BY SHEETNAME ERROR:", error.message);
        res.status(500).json({
            success: false,
            message: "Error retrieving store codes"
        });
    }
});

// ==========================
// CHECK STORE CODE DUPLICATE (UPDATED)
// ==========================
router.post("/check-store-code-duplicate", async (req, res) => {
    try {
        const { storeCode, promoNo, sheetname, promotype } = req.body;
        
        if (!storeCode || !promoNo || !sheetname || !promotype) {
            return res.status(400).json({
                success: false,
                message: "Required: storeCode, promoNo, sheetname, promotype"
            });
        }
        
        const duplicateCheck = await checkDuplicateStoreCode({
            storeCode: storeCode,
            promoNo: promoNo,
            sheetname: sheetname,
            promotype: promotype
        });
        
        res.json({
            success: true,
            isDuplicate: duplicateCheck.isDuplicate,
            duplicateId: duplicateCheck.duplicateId,
            condition: "storecode + promono + sheetname + promotype",
            details: {
                storeCode: storeCode,
                promoNo: promoNo,
                sheetname: sheetname,
                promotype: promotype
            }
        });
        
    } catch (error) {
        console.error("❌ CHECK STORE CODE DUPLICATE ERROR:", error.message);
        res.status(500).json({
            success: false,
            message: "Error checking duplicate"
        });
    }
});

// ==========================
// TEST ENDPOINT
// ==========================
router.get("/test", async (req, res) => {
    try {
        await db.query('SELECT 1 as test');
        
        // Check c4000 column type
        const c4000Type = await db.query(`
            SELECT column_name, data_type, character_maximum_length
            FROM information_schema.columns
            WHERE table_name = 'piamaintbl' AND column_name = 'c4000'
        `);
        
        const noxResult = await db.query('SELECT COUNT(DISTINCT nox) as count FROM pianumbering WHERE nox IS NOT NULL');
        const noxCount = noxResult.rows[0].count;
        
        const sampleNox = await db.query('SELECT nox FROM pianumbering WHERE nox IS NOT NULL ORDER BY nox LIMIT 10');
        const sampleValues = sampleNox.rows.map(row => row.nox);
        
        const userEmailResult = await db.query(`
            SELECT DISTINCT writeremail 
            FROM piamaintbl 
            WHERE writeremail IS NOT NULL 
            LIMIT 5
        `);
        
        const sheetnameResult = await db.query(`
            SELECT DISTINCT sheetname 
            FROM piamaintbl 
            WHERE sheetname IS NOT NULL 
            LIMIT 5
        `);
        
        const storeCodeStructure = await db.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'piastorecode' 
            AND column_name = 'sheetname'
        `);
        
        const hasSheetnameColumn = storeCodeStructure.rows.length > 0;
        
        res.json({
            success: true,
            message: "PIA Transactions API is working!",
            timestamp: new Date().toISOString(),
            c4000ColumnInfo: c4000Type.rows[0] || 'Column not found',
            tables: {
                piamaintbl: "Main data table (with writeremail and sheetname columns)",
                piastorecode: `Store codes table ${hasSheetnameColumn ? '(with sheetname column)' : ''}`,
                pianumbering: `${noxCount} NOX mappings`
            },
            duplicateCheck: {
                piamaintbl: "c9 & promotype & promono & c215 & c227 & c220 & c238 & statusx != 'deactivated'",
                piastorecode: "storecode + promono + sheetname + promotype"  // <<< UPDATED
            },
            userEmail: "Stored in writeremail column",
            sheetname: {
                piamaintbl: "Stored in sheetname column",
                piastorecode: hasSheetnameColumn ? "Stored in sheetname column" : "NOT available"
            },
            sampleUserEmails: userEmailResult.rows.map(row => row.writeremail),
            sampleSheetnames: sheetnameResult.rows.map(row => row.sheetname),
            noxMapping: `Dynamic mapping from pianumbering.nox to piamaintbl.c* columns`,
            sampleNoxValues: sampleValues,
            note: "Store codes duplicate checking now includes promotype condition"
        });
        
    } catch (error) {
        console.error("❌ TEST ERROR:", error.message);
        res.status(500).json({
            success: false,
            message: "Test endpoint error"
        });
    }
});

// ==========================
// CHECK C4000 COLUMN TYPE
// ==========================
router.get("/check-c4000-type", async (req, res) => {
    try {
        const result = await db.query(`
            SELECT column_name, data_type, character_maximum_length, numeric_precision, numeric_scale
            FROM information_schema.columns
            WHERE table_name = 'piamaintbl' AND column_name = 'c4000'
        `);
        
        res.json({
            success: true,
            columnInfo: result.rows[0] || 'Column not found'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// ==========================
// HEALTH CHECK
// ==========================
router.get("/health", async (req, res) => {
    try {
        await db.query('SELECT 1 as test');
        
        res.json({
            success: true,
            status: "healthy",
            timestamp: new Date().toISOString(),
            service: "PIA Transactions API",
            features: [
                "✓ Dynamic NOX mapping from pianumbering",
                "✓ Insert to piamaintbl with c* column mapping",
                "✓ Duplicate checking with 7 hardcoded conditions (including c238)",
                "✓ User email tracking (writeremail column)",
                "✓ Sheetname tracking in piamaintbl.sheetname",
                "✓ Store code management with sheetname + promotype condition"
            ],
            tracking: {
                userEmail: "From login, stored in writeremail",
                sheetname: {
                    piamaintbl: "From combo box, stored in sheetname column",
                    piastorecode: "Same sheetname stored in sheetname column"
                }
            },
            duplicateCheckConditions: {
                piamaintbl: "c9 + promotype + promono + c215 + c227 + c220 + c238",
                piastorecode: "storecode + promono + sheetname + promotype"  // <<< UPDATED
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            status: "unhealthy",
            error: error.message
        });
    }
});

export default router;