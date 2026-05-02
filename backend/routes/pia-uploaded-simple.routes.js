import express from 'express';
import pool from '../utils/database.js';

const router = express.Router();

router.get('/test', (req, res) => {
  res.json({ success: true, message: '📋 VIEW UPLOADED WORKING!' });
});

router.get('/get-uploaded', async (req, res) => {
  console.log('GET /get-uploaded');
  try {
    const { email } = req.query;
    if (!email || typeof email !== 'string' || email.trim() === '') {
      return res.status(400).json({ success: false, message: 'Email required' });
    }
    
    const query = `
      SELECT 
        p.promono,
        p.promotype,
        p.sheetname,
        p.c9,
        TO_CHAR(p.startdate, 'YYYY-MM-DD') as startdate,
        TO_CHAR(p.enddate, 'YYYY-MM-DD') as enddate,
        s.storecode,
        p.writeremail,
        TO_CHAR(p.datemade, 'YYYY-MM-DD HH24:MI:SS') as uploaddate
      FROM piamaintbl p
      JOIN piastorecode s
        ON s.promono::text = p.promono::text
       AND s.promotype::text = p.promotype::text
       AND s.sheetname = p.sheetname
      WHERE LOWER(TRIM(p.writeremail)) = LOWER(TRIM($1))
      ORDER BY p.datemade DESC
      LIMIT 100
    `;
    
    const result = await pool.query(query, [email.trim()]);
    console.log(`Found ${result.rows.length} records`);
    
    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
