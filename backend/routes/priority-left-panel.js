// priority-left.js - SUPER SIMPLE LEFT PANEL BACKEND
import express from 'express';
import pool from "../utils/database.js";

const router = express.Router();

// ✅ 1. GET ALL PRIORITY FOR LEFT PANEL (SIMPLE)
router.get('/left-panel-priority', async (req, res) => {
  try {
    console.log('📊 [LEFT-PANEL] Simple fetch...');
    
    // SIMPLE QUERY: get all active Priority
    const query = `
      SELECT DISTINCT 
        showx
      FROM piacontrol 
      WHERE writemade <> 'Deleted'
        AND showx IS NOT NULL
      ORDER BY showx
    `;
    
    const result = await pool.query(query);
    
    const priorityList = result.rows.map(row => ({
      showx: row.showx,
      // Default values
      hidexCount: 0,
      hasHidex: false,
      category: row.showx.split('_')[0] || 'OTHER'  // Simple category extraction
    }));
    
    res.json({
      success: true,
      data: priorityList,
      count: priorityList.length
    });
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;