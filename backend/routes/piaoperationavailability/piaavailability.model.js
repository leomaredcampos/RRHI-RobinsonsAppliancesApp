// piaavailability.model.js - Database queries para sa PIA Availability
// GAMITIN ANG database.js (hindi db.js)
import pool from '../../utils/database.js';

// ========== SELECT ALL RECORDS (excluding soft-deleted) ==========
export const selectAllAvailability = async () => {
  const query = `
    SELECT id, columnname, mopx, purposex, notapplied, appliedto, stoperx,
           writeremail, writemade, datemade
    FROM piaavailability
    WHERE LOWER(writemade) != 'deleted'
    ORDER BY id DESC
  `;
  return pool.query(query);
};

// ========== SELECT RECORD BY ID ==========
export const selectAvailabilityById = async (id) => {
  const query = `
    SELECT id, columnname, mopx, purposex, notapplied, appliedto, stoperx,
           writeremail, writemade, datemade
    FROM piaavailability
    WHERE id = $1
  `;
  const values = [id];
  return pool.query(query, values);
};

// ========== INSERT NEW RECORD ==========
export const insertAvailability = async (data) => {
  const {
    columnname,
    mopx,
    purposex,
    notapplied,
    appliedto,
    stoperx,
    writeremail,
    writemade
  } = data;

  const query = `
    INSERT INTO piaavailability (
      columnname, mopx, purposex, notapplied, appliedto, stoperx,
      writeremail, writemade, datemade
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP)
    RETURNING id
  `;
  const values = [
    columnname,
    mopx,
    purposex,
    notapplied,
    appliedto,
    stoperx,
    writeremail,
    writemade
  ];
  return pool.query(query, values);
};

// ========== UPDATE RECORD BY ID ==========
export const updateAvailabilityById = async (id, data) => {
  const {
    columnname,
    mopx,
    purposex,
    notapplied,
    appliedto,
    stoperx,
    writeremail,
    writemade
  } = data;

  const query = `
    UPDATE piaavailability
    SET columnname = $1,
        mopx = $2,
        purposex = $3,
        notapplied = $4,
        appliedto = $5,
        stoperx = $6,
        writeremail = $7,
        writemade = $8,
        datemade = CURRENT_TIMESTAMP
    WHERE id = $9
    RETURNING id
  `;
  const values = [
    columnname,
    mopx,
    purposex,
    notapplied,
    appliedto,
    stoperx,
    writeremail,
    writemade,
    id
  ];
  return pool.query(query, values);
};

// ========== SOFT DELETE RECORDS ==========
export const softDeleteAvailability = async (data) => {
  const { ids, writeremail, writemade } = data;

  const query = `
    UPDATE piaavailability
    SET writeremail = $1,
        writemade = $2,
        datemade = CURRENT_TIMESTAMP
    WHERE id = ANY($3::int[])
    RETURNING id
  `;
  const values = [writeremail, writemade, ids];
  return pool.query(query, values);
};