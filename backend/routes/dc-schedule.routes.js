import express from 'express';
import dbPool from '../utils/database.js';

const router = express.Router();

// GET /api/dc-schedules?date=YYYY-MM-DD
router.get('/', async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ success: false, message: 'Date required' });
    }

    // Get latest slotx from dcallowance (ORDER BY id DESC LIMIT 1)
    const allowanceResult = await dbPool.query(
      'SELECT slotx FROM dcallowance ORDER BY id DESC LIMIT 1'
    );
    
    const maxSlots = allowanceResult.rows.length > 0 ? allowanceResult.rows[0].slotx : 4;

    console.log('[DC-SCHEDULE] Latest slotx from dcallowance:', maxSlots);

    res.json({
      success: true,
      schedules: [],
      maxSlots
    });
  } catch (error) {
    console.error('[DC-SCHEDULE] Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
