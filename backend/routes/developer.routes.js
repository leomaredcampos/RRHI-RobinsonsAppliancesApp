// backend/routes/developer.routes.js
import express from 'express';
import pool from '../utils/database.js';

const router = express.Router();

// Execute SQL Query
router.post('/execute-sql', async (req, res) => {
  const startTime = Date.now();
  
  try {
    const { query, userEmail } = req.body;
    
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ 
        success: false, 
        message: 'Query is required' 
      });
    }

    console.log(`🛠️ [SQL QUERY] User: ${userEmail}`);
    console.log(`📝 Query: ${query.substring(0, 200)}${query.length > 200 ? '...' : ''}`);

    // Execute query
    const result = await pool.query(query);
    
    const executionTime = `${Date.now() - startTime}ms`;
    
    console.log(`✅ Query executed successfully • ${result.rowCount} rows • ${executionTime}`);

    // Return results
    res.json({
      success: true,
      rows: result.rows || [],
      rowCount: result.rowCount || 0,
      command: result.command,
      executionTime: executionTime,
      message: result.command === 'SELECT' 
        ? `Retrieved ${result.rowCount} row(s)` 
        : `${result.command} executed successfully`
    });

  } catch (error) {
    console.error('❌ SQL Query Error:', error.message);
    
    res.status(500).json({
      success: false,
      message: error.message,
      detail: error.detail || '',
      hint: error.hint || '',
      position: error.position || ''
    });
  }
});

export default router;
