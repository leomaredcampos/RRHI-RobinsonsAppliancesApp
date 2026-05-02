// piaparticipated.model.js - Database queries para sa Participated feature
import pool from '../../utils/database.js';

// ========== SELECT ALL RECORDS (excluding soft-deleted) ==========
export const selectAllParticipated = async () => {
  const query = `
    SELECT id, columnname, mopx, descx, triggeredby, triggeredby2,
           arrangex, arrangey, sheetname, conditionx,
           writeremail, writemade, datemade
    FROM piaparticipated
    WHERE writemade != 'deleted'
    ORDER BY id DESC
  `;
  return pool.query(query);
};

// ========== SELECT RECORD BY ID ==========
export const selectParticipatedById = async (id) => {
  const query = `
    SELECT id, columnname, mopx, descx, triggeredby, triggeredby2,
           arrangex, arrangey, sheetname, conditionx,
           writeremail, writemade, datemade
    FROM piaparticipated
    WHERE id = $1
  `;
  const values = [id];
  return pool.query(query, values);
};

// ========== INSERT NEW RECORD ==========
export const insertParticipated = async (data) => {
  const {
    columnname,
    mopx,
    descx,
    triggeredby,
    triggeredby2,
    arrangex,
    arrangey,
    sheetname,
    conditionx,
    writeremail,
    writemade
  } = data;

  const query = `
    INSERT INTO piaparticipated (
      columnname, mopx, descx, triggeredby, triggeredby2,
      arrangex, arrangey, sheetname, conditionx,
      writeremail, writemade, datemade
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, CURRENT_TIMESTAMP)
    RETURNING id
  `;
  const values = [
    columnname,
    mopx,
    descx || null,
    triggeredby || null,
    triggeredby2 || null,
    arrangex || null,
    arrangey || null,
    sheetname || null,
    conditionx || null,
    writeremail,
    writemade
  ];
  return pool.query(query, values);
};

// ========== UPDATE RECORD BY ID ==========
export const updateParticipatedById = async (id, data) => {
  const {
    columnname,
    mopx,
    descx,
    triggeredby,
    triggeredby2,
    arrangex,
    arrangey,
    sheetname,
    conditionx,
    writeremail,
    writemade
  } = data;

  const query = `
    UPDATE piaparticipated
    SET columnname = $1,
        mopx = $2,
        descx = $3,
        triggeredby = $4,
        triggeredby2 = $5,
        arrangex = $6,
        arrangey = $7,
        sheetname = $8,
        conditionx = $9,
        writeremail = $10,
        writemade = $11,
        datemade = CURRENT_TIMESTAMP
    WHERE id = $12
    RETURNING id
  `;
  const values = [
    columnname,
    mopx,
    descx || null,
    triggeredby || null,
    triggeredby2 || null,
    arrangex || null,
    arrangey || null,
    sheetname || null,
    conditionx || null,
    writeremail,
    writemade,
    id
  ];
  return pool.query(query, values);
};

// ========== SOFT DELETE RECORDS ==========
export const softDeleteParticipated = async (data) => {
  const { ids, writeremail, writemade } = data;

  const query = `
    UPDATE piaparticipated
    SET writeremail = $1,
        writemade = $2,
        datemade = CURRENT_TIMESTAMP
    WHERE id = ANY($3::int[])
    RETURNING id
  `;
  const values = [writeremail, writemade, ids];
  return pool.query(query, values);
};