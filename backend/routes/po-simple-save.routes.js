import express from 'express';
import pool from '../utils/database.js';

const router = express.Router();

// Helper function to format date to yyyy/mm/dd
const formatDate = (dateStr) => {
  if (!dateStr || dateStr === '') return null;
  
  try {
    // Handle Excel date serial numbers
    if (!isNaN(dateStr) && Number(dateStr) > 40000) {
      const excelEpoch = new Date(1899, 11, 30);
      const date = new Date(excelEpoch.getTime() + Number(dateStr) * 86400000);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}/${month}/${day}`;
    }
    
    // Handle string dates
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr; // Return original if invalid
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}/${month}/${day}`;
  } catch (e) {
    return dateStr; // Return original if error
  }
};

router.post('/save-unreceived-po', async (req, res) => {
  try {
    const { data, email, batchIndex = 0 } = req.body;
    
    if (!data || !Array.isArray(data)) {
      return res.status(400).json({ success: false, message: 'Invalid data' });
    }

    const BATCH_SIZE = 100;
    const start = batchIndex * BATCH_SIZE;
    const end = start + BATCH_SIZE;
    const batch = data.slice(start, end);
    const hasMore = end < data.length;

    let inserted = 0;
    let updated = 0;
    let skipped = 0;

    for (const row of batch) {
      // Format date columns
      const formattedRow = { ...row };
      if (formattedRow.canceldate) formattedRow.canceldate = formatDate(formattedRow.canceldate);
      if (formattedRow.entrydate) formattedRow.entrydate = formatDate(formattedRow.entrydate);
      if (formattedRow.expectedreceiptdate) formattedRow.expectedreceiptdate = formatDate(formattedRow.expectedreceiptdate);
      
      const { pono, skuno, vendorno, buyer, location2 } = formattedRow;
      
      const existing = await pool.query(
        `SELECT * FROM pononreleasedtbl WHERE pono = $1 AND skuno = $2 AND vendorno = $3 AND buyer = $4 AND location2 = $5`,
        [pono, skuno, vendorno, buyer, location2]
      );

      if (existing.rows.length > 0) {
        const existingRow = existing.rows[0];
        let hasChanges = false;

        for (const [key, value] of Object.entries(formattedRow)) {
          if (key === 'pono' || key === 'skuno' || key === 'vendorno' || key === 'buyer' || key === 'location2') continue;
          if (existingRow[key] !== value) {
            hasChanges = true;
            break;
          }
        }

        if (hasChanges) {
          const setClauses = [];
          const values = [];
          let idx = 1;

          for (const [key, value] of Object.entries(formattedRow)) {
            if (key === 'pono' || key === 'skuno' || key === 'vendorno' || key === 'buyer' || key === 'location2') continue;
            setClauses.push(`${key} = $${idx}`);
            values.push(value);
            idx++;
          }

          setClauses.push(`datemade = NOW()`);
          setClauses.push(`emailx = $${idx}`);
          setClauses.push(`writemade = $${idx + 1}`);
          values.push(email, 'Update');
          
          const whereIdx = idx + 2;
          values.push(pono, skuno, vendorno, buyer, location2);

          await pool.query(
            `UPDATE pononreleasedtbl SET ${setClauses.join(', ')} WHERE pono = $${whereIdx} AND skuno = $${whereIdx + 1} AND vendorno = $${whereIdx + 2} AND buyer = $${whereIdx + 3} AND location2 = $${whereIdx + 4}`,
            values
          );
          updated++;
        } else {
          skipped++;
        }
      } else {
        const cols = Object.keys(formattedRow);
        const placeholders = cols.map((_, i) => `$${i + 1}`);
        const vals = Object.values(formattedRow);

        await pool.query(
          `INSERT INTO pononreleasedtbl (${cols.join(', ')}, datemade, emailx, writemade) VALUES (${placeholders.join(', ')}, NOW(), $${vals.length + 1}, $${vals.length + 2})`,
          [...vals, email, 'Insertion']
        );
        inserted++;
      }
    }

    res.json({
      success: true,
      inserted,
      updated,
      skipped,
      hasMore,
      nextBatch: batchIndex + 1,
      progress: `${Math.min(end, data.length)}/${data.length}`
    });
  } catch (error) {
    console.error('Save error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
