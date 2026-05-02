// backend/routes/totp.routes.js
import express from 'express';
import {
  setupTotpForUser,
  enableTotpForUser,
  disableTotpForUser,
  getTotpStatus,
  verifyTotpToken,
} from '../utils/totp.js';
import { totpRateLimitMiddleware, recordTotpFailedAttempt, clearTotpAttempts } from '../middleware/totpRateLimit.middleware.js';
import { logLoginAttempt, logTotpSetup, logTotpDisable } from '../middleware/auditLog.middleware.js';

const router = express.Router();

// ========== SETUP TOTP ==========
router.post('/setup', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email required' });
    }

    console.log(`📱 Setting up TOTP for: ${email}`);
    logTotpSetup(email, 'setup-initiated');

    const totpSetup = await setupTotpForUser(email);

    res.json({
      success: true,
      message: 'TOTP setup initiated',
      data: {
        secret: totpSetup.secret,
        qrCode: totpSetup.qrCode,
        manualEntryKey: totpSetup.manualEntryKey,
      },
    });
  } catch (error) {
    console.error('❌ Setup error:', error.message);
    res.status(500).json({ success: false, message: 'Setup failed', error: error.message });
  }
});

// ========== VERIFY AND ENABLE TOTP ==========
router.post('/verify-and-enable', totpRateLimitMiddleware, async (req, res) => {
  try {
    const { email, totpSecret, totpToken } = req.body;

    if (!email || !totpSecret || !totpToken) {
      return res.status(400).json({ success: false, message: 'Invalid code' });
    }

    console.log(`🔐 Verifying TOTP token for: ${email}`);

    // Verify the token
    const isValid = verifyTotpToken(totpSecret, totpToken);

    if (!isValid) {
      const rateLimit = recordTotpFailedAttempt(email);
      if (rateLimit.delayRequired) {
        return res.status(429).json({ success: false, message: 'Invalid code' });
      }
      return res.status(400).json({ success: false, message: 'Invalid code' });
    }

    // Enable TOTP for user
    await enableTotpForUser(email, totpSecret);
    clearTotpAttempts(email);
    logTotpSetup(email, 'enabled');

    res.json({
      success: true,
      message: '✅ TOTP enabled successfully',
    });
  } catch (error) {
    console.error('❌ Verification error:', error.message);
    res.status(500).json({ success: false, message: 'Invalid code' });
  }
});

// ========== VERIFY TOTP TOKEN (LOGIN) ==========
router.post('/verify', totpRateLimitMiddleware, async (req, res) => {
  try {
    const { email, totpToken } = req.body;

    if (!email || !totpToken) {
      return res.status(400).json({ success: false, message: 'Invalid code' });
    }

    console.log(`🔐 Verifying TOTP login token for: ${email}`);

    // Get user's TOTP secret
    const db = (await import('../utils/database.js')).default;
    const result = await db.query(
      `SELECT totp_secret, totp_enabled FROM accesstbl 
       WHERE LOWER("EmailAddress") = LOWER($1)`,
      [email]
    );

    if (result.rows.length === 0 || !result.rows[0].totp_enabled) {
      const rateLimit = recordTotpFailedAttempt(email);
      if (rateLimit.delayRequired) {
        logLoginAttempt(email, 'TOTP', false, `Delay: ${rateLimit.delaySeconds}s`);
        return res.status(429).json({ success: false, message: 'Invalid code' });
      }
      logLoginAttempt(email, 'TOTP', false, 'TOTP not enabled');
      return res.status(400).json({ success: false, message: 'Invalid code' });
    }

    const totpSecret = result.rows[0].totp_secret;

    // Verify token
    const isValid = verifyTotpToken(totpSecret, totpToken);

    if (!isValid) {
      const rateLimit = recordTotpFailedAttempt(email);
      if (rateLimit.delayRequired) {
        logLoginAttempt(email, 'TOTP', false, `Delay: ${rateLimit.delaySeconds}s`);
        return res.status(429).json({ success: false, message: 'Invalid code' });
      }
      logLoginAttempt(email, 'TOTP', false, 'Invalid token');
      return res.status(400).json({ success: false, message: 'Invalid code' });
    }

    clearTotpAttempts(email);
    logLoginAttempt(email, 'TOTP', true);
    res.json({
      success: true,
      message: '✅ TOTP verified successfully',
    });
  } catch (error) {
    console.error('❌ Verification error:', error.message);
    res.status(500).json({ success: false, message: 'Invalid code' });
  }
});

// ========== GET TOTP STATUS ==========
router.get('/status', async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email required' });
    }

    console.log(`📱 Getting TOTP status for: ${email}`);

    const status = await getTotpStatus(email);

    res.json({
      success: true,
      data: status,
    });
  } catch (error) {
    console.error('❌ Status error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to get status', error: error.message });
  }
});

// ========== DISABLE TOTP ==========
router.post('/disable', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email required' });
    }

    console.log(`🚫 Disabling TOTP for: ${email}`);
    logTotpDisable(email, 'user-initiated');

    await disableTotpForUser(email);

    res.json({
      success: true,
      message: '✅ TOTP disabled successfully',
    });
  } catch (error) {
    console.error('❌ Disable error:', error.message);
    res.status(500).json({ success: false, message: 'Disable failed' });
  }
});

export default router;
