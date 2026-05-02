// backend/routes/entraId.routes.js
import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getAccessToken, getUserInfo, syncUserToDatabase, validateSessionToken } from '../utils/entraId.js';

const router = express.Router();

const TENANT_ID = process.env.AZURE_TENANT_ID;
const CLIENT_ID = process.env.AZURE_CLIENT_ID;
const REDIRECT_URI = process.env.AZURE_REDIRECT_URI || 'http://localhost:3000/auth/callback';

// ========== LOGIN ENDPOINT ==========
router.get('/login', (req, res) => {
  const authUrl = `https://login.microsoftonline.com/${TENANT_ID}/oauth2/v2.0/authorize?` +
    `client_id=${CLIENT_ID}` +
    `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
    `&response_type=code` +
    `&scope=${encodeURIComponent('https://graph.microsoft.com/.default')}` +
    `&response_mode=query`;

  console.log('🔐 Redirecting to Microsoft login...');
  res.redirect(authUrl);
});

// ========== CALLBACK ENDPOINT ==========
router.get('/callback', async (req, res) => {
  try {
    const { code, error } = req.query;

    if (error) {
      console.error('❌ Microsoft auth error:', error);
      return res.status(400).json({ success: false, message: 'Authentication failed', error });
    }

    if (!code) {
      return res.status(400).json({ success: false, message: 'No authorization code received' });
    }

    console.log('🔄 Processing authorization code...');

    // Get access token
    const accessToken = await getAccessToken(code);
    console.log('✅ Access token obtained');

    // Get user info from Microsoft
    const microsoftUser = await getUserInfo(accessToken);
    console.log('✅ User info retrieved:', microsoftUser.userPrincipalName);

    // Generate session token and device ID
    const sessionToken = uuidv4();
    const deviceId = req.headers['user-agent'] || 'unknown-device';

    // Sync user to database
    const { email, displayName } = await syncUserToDatabase(microsoftUser, sessionToken, deviceId);

    console.log(`✅ User ${email} authenticated successfully`);

    // Return session info
    res.json({
      success: true,
      message: 'Authentication successful',
      user: {
        email: email,
        displayName: displayName,
        sessionToken: sessionToken,
        deviceId: deviceId,
      },
    });
  } catch (error) {
    console.error('❌ Callback error:', error.message);
    res.status(500).json({ success: false, message: 'Authentication failed', error: error.message });
  }
});

// ========== VALIDATE SESSION ==========
router.post('/validate-session', async (req, res) => {
  try {
    const { email, sessionToken } = req.body;

    if (!email || !sessionToken) {
      return res.status(400).json({ success: false, message: 'Email and session token required' });
    }

    const isValid = await validateSessionToken(email, sessionToken);

    if (isValid) {
      res.json({ success: true, message: 'Session valid' });
    } else {
      res.status(401).json({ success: false, message: 'Invalid session' });
    }
  } catch (error) {
    console.error('❌ Validation error:', error.message);
    res.status(500).json({ success: false, message: 'Validation failed' });
  }
});

// ========== LOGOUT ==========
router.post('/logout', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email required' });
    }

    console.log(`🚪 Logging out user: ${email}`);

    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    console.error('❌ Logout error:', error.message);
    res.status(500).json({ success: false, message: 'Logout failed' });
  }
});

export default router;
