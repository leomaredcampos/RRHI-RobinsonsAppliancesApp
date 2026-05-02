// backend/routes/pia-view-uploaded.routes.js
import express from 'express';
import pool from '../utils/database.js';

const router = express.Router();

router.get('/test', (req, res) => {
  res.json({ success: true, message: '📋 PIA VIEW UPLOADED API is working!', timestamp: new Date().toISOString() });
});

router.get('/get-uploaded', async (req, res) => {
  console.log('[PIA-UPLOADED] GET /api/pia-uploaded/get-uploaded');
  try {
    const { email, startDate, endDate, promoNo, promoType, storeCode, sku, writemade } = req.query;

    if (!email || typeof email !== 'string' || email.trim() === '') {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    let query = `
      SELECT DISTINCT
        p.promono,
        p.promotype,
        p.sheetname,
        p.c9,
        TO_CHAR(p.startdate, 'YYYY-MM-DD') as startdate,
        TO_CHAR(p.enddate, 'YYYY-MM-DD') as enddate,
        s.storecode,
        p.writemade,
        p.datemade,
        TO_CHAR(p.datemade, 'YYYY-MM-DD HH24:MI:SS') as uploaddate
      FROM piamaintbl p
      JOIN piastorecode s
        ON s.promono::text = p.promono::text
       AND s.promotype::text = p.promotype::text
       AND s.sheetname = p.sheetname
      WHERE LOWER(TRIM(p.writeremail)) = LOWER(TRIM($1))
    `;

    const params = [email.trim()];
    let idx = 2;

    if (startDate && typeof startDate === 'string' && startDate.trim()) {
      query += ` AND p.startdate >= $${idx}::date`;
      params.push(startDate.trim()); idx++;
    }
    if (endDate && typeof endDate === 'string' && endDate.trim()) {
      query += ` AND p.enddate <= $${idx}::date`;
      params.push(endDate.trim()); idx++;
    }
    if (promoNo && typeof promoNo === 'string' && promoNo.trim()) {
      query += ` AND p.promono::text ILIKE $${idx}`;
      params.push(`%${promoNo.trim()}%`); idx++;
    }
    if (promoType && typeof promoType === 'string' && promoType.trim()) {
      query += ` AND LOWER(p.promotype) ILIKE $${idx}`;
      params.push(`%${promoType.trim().toLowerCase()}%`); idx++;
    }
    if (storeCode && typeof storeCode === 'string' && storeCode.trim()) {
      query += ` AND LOWER(s.storecode) ILIKE $${idx}`;
      params.push(`%${storeCode.trim().toLowerCase()}%`); idx++;
    }
    if (sku && typeof sku === 'string' && sku.trim()) {
      query += ` AND p.c9 ILIKE $${idx}`;
      params.push(`%${sku.trim()}%`); idx++;
    }
    if (writemade && typeof writemade === 'string' && writemade.trim()) {
      query += ` AND LOWER(p.writemade) = LOWER($${idx})`;
      params.push(writemade.trim()); idx++;
    }

    query += ` ORDER BY p.datemade DESC, p.promono DESC LIMIT 500`;

    const result = await pool.query(query, params);
    console.log(`[PIA-UPLOADED] Found ${result.rows.length} records`);

    res.json({ success: true, data: result.rows, count: result.rows.length });

  } catch (error) {
    console.error('[PIA-UPLOADED] Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
