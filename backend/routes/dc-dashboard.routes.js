import express from 'express';
import dbPool from '../utils/database.js';

const router = express.Router();

// GET /api/dc-dashboard-stats
router.get('/', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    // Total schedules
    const totalResult = await dbPool.query('SELECT COUNT(*) as count FROM dcschedule');
    
    // Today's schedules
    const todayResult = await dbPool.query(
      'SELECT COUNT(*) as count FROM dcschedule WHERE scheduledate = $1',
      [today]
    );
    
    // Pending POs (example - adjust based on your PO table structure)
    const pendingResult = await dbPool.query(
      "SELECT COUNT(*) as count FROM poreleased WHERE status = 'pending'"
    );
    
    // Completed POs (example - adjust based on your PO table structure)
    const completedResult = await dbPool.query(
      "SELECT COUNT(*) as count FROM poreleased WHERE status = 'completed'"
    );

    res.json({
      success: true,
      stats: {
        totalSchedules: parseInt(totalResult.rows[0].count),
        todaySchedules: parseInt(todayResult.rows[0].count),
        pendingPOs: parseInt(pendingResult.rows[0].count),
        completedPOs: parseInt(completedResult.rows[0].count)
      }
    });
  } catch (error) {
    console.error('[DC-DASHBOARD] Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
