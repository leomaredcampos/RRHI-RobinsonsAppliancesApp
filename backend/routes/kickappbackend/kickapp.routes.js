// backend/routes/kickappbackend/kickapp.routes.js
import express from 'express';
import pool from '../../utils/database.js';

const router = express.Router();

// ==========================
// HELPER: GET CONTROLLED DEPARTMENTS NG ISANG WRITER
// ==========================
async function getControlledDepartments(writerEmail) {
  if (!writerEmail) return [];

  try {
    // 1. Kunin ang department (deptx) ng writer
    const writerDeptQuery = `
      SELECT "deptx"
      FROM accesstbl 
      WHERE LOWER("EmailAddress") = LOWER($1)
      LIMIT 1
    `;
    const writerResult = await pool.query(writerDeptQuery, [writerEmail]);

    if (writerResult.rows.length === 0) return [];

    const writerDepartment = writerResult.rows[0].deptx;
    console.log('📝 Writer department: %s', writerDepartment);

    // 2. Kunin ang lahat ng department (deptx)
    const allDeptQuery = `
      SELECT DISTINCT "deptx"
      FROM accesstbl 
      WHERE "deptx" IS NOT NULL AND "deptx" != ''
      ORDER BY "deptx"
    `;
    const allDeptResult = await pool.query(allDeptQuery);
    const allDepartments = allDeptResult.rows.map(row => row.deptx);

    // 3. Para sa bawat department, tingnan kung ang writerDepartment ay nasa access columns nila
    const controlledDepartments = [];

    for (const dept of allDepartments) {
      const accessQuery = `
        SELECT "access1", "access2", "access3", "access4"
        FROM accesstbl 
        WHERE "deptx" = $1
          AND (
            "access1" IS NOT NULL OR 
            "access2" IS NOT NULL OR 
            "access3" IS NOT NULL OR 
            "access4" IS NOT NULL
          )
        LIMIT 1
      `;
      const accessResult = await pool.query(accessQuery, [dept]);

      if (accessResult.rows.length > 0) {
        const access = accessResult.rows[0];
        const accessList = [
          access.access1,
          access.access2,
          access.access3,
          access.access4
        ].filter(val => val && val.trim() !== '');

        if (accessList.includes(writerDepartment)) {
          controlledDepartments.push(dept);
        }
      }
    }

    console.log('✅ Writer (%s) controls:', writerEmail, controlledDepartments);
    return controlledDepartments;

  } catch (error) {
    console.error('❌ Error getting controlled departments:', error);
    return [];
  }
}

// ==========================
// GET ALL USERS (para sa datagrid)
// ==========================
router.get('/all-users', async (req, res) => {
  try {
    const { writerEmail } = req.query;

    const query = `
      SELECT 
        "EmailAddress" as email,
        "deptx" as department,
        array_agg(DISTINCT "StoreCode") as store_codes,
        array_agg(DISTINCT "StoreDescription") as store_descriptions,
        array_agg(DISTINCT "regionx") as regions,
        array_agg(DISTINCT "bu") as bus
      FROM accesstbl
      WHERE "EmailAddress" IS NOT NULL AND "EmailAddress" != ''
      GROUP BY "EmailAddress", "deptx"
      ORDER BY "EmailAddress"
    `;

    const result = await pool.query(query);

    let users = result.rows;
    if (writerEmail) {
      const controlledDepts = await getControlledDepartments(writerEmail);
      users = users.filter(user => controlledDepts.includes(user.department));
    }

    res.json({
      success: true,
      users: users
    });
  } catch (error) {
    console.error('❌ Error fetching all users:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================
// ADD USER (INSERT sa accesstbl) – simplified, only columns that exist
// ==========================
router.post('/add-user', async (req, res) => {
  const client = await pool.connect();
  try {
    const { storeCode, storeDescription, region, email, bu, writerEmail } = req.body;

    // Validation
    if (!storeCode || !storeDescription || !region || !email || !bu || !writerEmail) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Hardcode department to 'Store'
    const targetDepartment = 'Store';

    // Check permission: can the writer add users to 'Store'?
    const controlledDepts = await getControlledDepartments(writerEmail);
    if (!controlledDepts.includes(targetDepartment)) {
      return res.status(403).json({
        success: false,
        message: `You don't have permission to add users to ${targetDepartment} department`
      });
    }

    // Check kung existing na ang email
    const existingCheck = await client.query(
      `SELECT "EmailAddress" FROM accesstbl WHERE LOWER("EmailAddress") = LOWER($1)`,
      [email]
    );

    if (existingCheck.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists in the system'
      });
    }

    await client.query('BEGIN');

    const insertQuery = `
      INSERT INTO accesstbl (
        "StoreCode",
        "StoreDescription",
        "regionx",
        "bu",
        "deptx",
        "EmailAddress",
        "registraremail",
        "writermade",
        "datemade"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
    `;
    await client.query(insertQuery, [
      storeCode,
      storeDescription,
      region,
      bu,
      targetDepartment,
      email,
      writerEmail,
      'Insertion'
    ]);

    // Log sa registrationtbl
    const logQuery = `
      INSERT INTO registrationtbl (
        "deptx", "storecode", "appx", "writeremail", "writemade", "datemade", "usercode"
      ) VALUES ($1, $2, $3, $4, $5, NOW(), $6)
    `;
    await client.query(logQuery, [
      targetDepartment,
      storeCode,
      'User Addition',
      writerEmail,
      'Insertion',
      email
    ]);

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'User added successfully'
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error adding user:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding user',
      error: error.message
    });
  } finally {
    client.release();
  }
});

// ==========================
// SOFT DELETE USER (UPDATE sa accesstbl) – full update with all columns
// ==========================
router.delete('/delete-user', async (req, res) => {
  const client = await pool.connect();
  try {
    const { email, writerEmail } = req.body;

    if (!email || !writerEmail) {
      return res.status(400).json({
        success: false,
        message: 'Email and writerEmail are required'
      });
    }

    // 1. Kunin ang department (deptx) ng user na ide-delete
    const userDeptQuery = `
      SELECT "deptx"
      FROM accesstbl
      WHERE LOWER("EmailAddress") = LOWER($1)
      LIMIT 1
    `;
    const userDeptResult = await client.query(userDeptQuery, [email]);
    if (userDeptResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    const targetDepartment = userDeptResult.rows[0].deptx;

    // 2. Kunin ang controlled departments ng writer
    const controlledDepts = await getControlledDepartments(writerEmail);
    if (!controlledDepts.includes(targetDepartment)) {
      return res.status(403).json({
        success: false,
        message: `You don't have permission to delete users in ${targetDepartment} department`
      });
    }

    await client.query('BEGIN');

    const updateQuery = `
      UPDATE accesstbl
      SET 
        "userstatus" = 'Inactive',
        "totp_enabled" = false,
        "registraremail" = $2,
        "datemade" = NOW(),
        "status" = 'Locked',
        "writermade" = 'deleted'
      WHERE LOWER("EmailAddress") = LOWER($1)
    `;
    const updateResult = await client.query(updateQuery, [email, writerEmail]);

    // Log sa registrationtbl
    const logQuery = `
      INSERT INTO registrationtbl (
        "deptx", "storecode", "appx", "writeremail", "writemade", "datemade", "usercode"
      ) VALUES ($1, $2, $3, $4, $5, NOW(), $6)
    `;
    await client.query(logQuery, [
      targetDepartment,
      'Deleted via Kick App',
      'User Deletion',
      writerEmail,
      'Deletion',
      email
    ]);

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'User deleted successfully',
      deletedCount: updateResult.rowCount
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user',
      error: error.message
    });
  } finally {
    client.release();
  }
});

export default router;