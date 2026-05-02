// piainstruct.model.js - Database queries para sa Instruct feature
import pool from '../../utils/database.js';

// ========== SELECT ALL RECORDS (excluding soft-deleted) ==========
export const selectAllInstruct = async () => {
  const query = `
    SELECT id, columnname, termsx, mopmaster, writeremail, writemade, datemade
    FROM piainstruct
    WHERE writemade != 'deleted'
    ORDER BY id DESC
  `;
  return pool.query(query);
};

// ========== SELECT RECORD BY ID ==========
export const selectInstructById = async (id) => {
  const query = `
    SELECT id, columnname, termsx, mopmaster, writeremail, writemade, datemade
    FROM piainstruct
    WHERE id = $1
  `;
  const values = [id];
  return pool.query(query, values);
};

// ========== CHECK IF MOPMASTER EXISTS ==========
export const checkMopmasterExists = async (mopmaster) => {
  const query = `
    SELECT id FROM piainstruct 
    WHERE mopmaster = $1 AND writemade != 'deleted'
  `;
  const values = [mopmaster];
  const result = await pool.query(query, values);
  return result.rowCount > 0;
};

// ========== INSERT NEW RECORD (with duplicate check) ==========
export const insertInstruct = async (data) => {
  const {
    columnname,
    termsx,
    mopmaster,
    writeremail,
    writemade
  } = data;

  // 🔍 CHECK MUNA KUNG EXISTING ANG MOPMASTER
  const exists = await checkMopmasterExists(mopmaster);
  if (exists) {
    const error = new Error(`MOP Master '${mopmaster}' already exists`);
    error.code = 'DUPLICATE_MOPMASTER';
    throw error;
  }

  // ✅ KUNG WALA, TSKA MAG-INSERT
  const query = `
    INSERT INTO piainstruct (
      columnname, termsx, mopmaster, writeremail, writemade, datemade
    ) VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
    RETURNING id
  `;
  const values = [
    columnname,
    termsx || null,
    mopmaster,
    writeremail,
    writemade
  ];
  return pool.query(query, values);
};

// ========== UPDATE RECORD BY ID ==========
export const updateInstructById = async (id, data) => {
  const {
    columnname,
    termsx,
    mopmaster,
    writeremail,
    writemade
  } = data;

  // 🔍 PARA SA UPDATE: Check kung may ibang record na gumagamit ng mopmaster na ito
  const checkQuery = `
    SELECT id FROM piainstruct 
    WHERE mopmaster = $1 
      AND id != $2 
      AND writemade != 'deleted'
  `;
  const checkValues = [mopmaster, id];
  const checkResult = await pool.query(checkQuery, checkValues);
  
  if (checkResult.rowCount > 0) {
    const error = new Error(`MOP Master '${mopmaster}' already exists with another record`);
    error.code = 'DUPLICATE_MOPMASTER';
    throw error;
  }

  // ✅ KUNG WALANG IBANG GUMAGAMIT, TSKA I-UPDATE
  const query = `
    UPDATE piainstruct
    SET columnname = $1,
        termsx = $2,
        mopmaster = $3,
        writeremail = $4,
        writemade = $5,
        datemade = CURRENT_TIMESTAMP
    WHERE id = $6
    RETURNING id
  `;
  const values = [
    columnname,
    termsx || null,
    mopmaster,
    writeremail,
    writemade,
    id
  ];
  return pool.query(query, values);
};

// ========== SOFT DELETE RECORDS ==========
export const softDeleteInstruct = async (data) => {
  const { ids, writeremail, writemade } = data;

  const query = `
    UPDATE piainstruct
    SET writeremail = $1,
        writemade = $2,
        datemade = CURRENT_TIMESTAMP
    WHERE id = ANY($3::int[])
    RETURNING id
  `;
  const values = [writeremail, writemade, ids];
  return pool.query(query, values);
};