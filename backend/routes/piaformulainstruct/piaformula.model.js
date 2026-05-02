// piaformula.model.js - Database queries para sa Formula feature
import pool from '../../utils/database.js';

// ========== SELECT ALL RECORDS (excluding soft-deleted) ==========
export const selectAllFormula = async () => {
  const query = `
    SELECT id, descx, operationx, writeremail, writemade, datemade
    FROM piaformula
    WHERE writemade != 'deleted'
    ORDER BY id DESC
  `;
  return pool.query(query);
};

// ========== SELECT RECORD BY ID ==========
export const selectFormulaById = async (id) => {
  const query = `
    SELECT id, descx, operationx, writeremail, writemade, datemade
    FROM piaformula
    WHERE id = $1
  `;
  const values = [id];
  return pool.query(query, values);
};

// ========== INSERT NEW RECORD ==========
export const insertFormula = async (data) => {
  const {
    descx,
    operationx,
    writeremail,
    writemade
  } = data;

  const query = `
    INSERT INTO piaformula (
      descx, operationx, writeremail, writemade, datemade
    ) VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
    RETURNING id
  `;
  const values = [
    descx,
    operationx,
    writeremail,
    writemade
  ];
  return pool.query(query, values);
};

// ========== UPDATE RECORD BY ID ==========
export const updateFormulaById = async (id, data) => {
  const {
    descx,
    operationx,
    writeremail,
    writemade
  } = data;

  const query = `
    UPDATE piaformula
    SET descx = $1,
        operationx = $2,
        writeremail = $3,
        writemade = $4,
        datemade = CURRENT_TIMESTAMP
    WHERE id = $5
    RETURNING id
  `;
  const values = [
    descx,
    operationx,
    writeremail,
    writemade,
    id
  ];
  return pool.query(query, values);
};

// ========== SOFT DELETE RECORDS ==========
export const softDeleteFormula = async (data) => {
  const { ids, writeremail, writemade } = data;

  const query = `
    UPDATE piaformula
    SET writeremail = $1,
        writemade = $2,
        datemade = CURRENT_TIMESTAMP
    WHERE id = ANY($3::int[])
    RETURNING id
  `;
  const values = [writeremail, writemade, ids];
  return pool.query(query, values);
};