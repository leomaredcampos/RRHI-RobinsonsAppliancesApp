// backend/utils/entraId.js
import db from './database.js';

const TENANT_ID = process.env.AZURE_TENANT_ID;
const CLIENT_ID = process.env.AZURE_CLIENT_ID;
const CLIENT_SECRET = process.env.AZURE_CLIENT_SECRET;
const REDIRECT_URI = process.env.AZURE_REDIRECT_URI || 'http://localhost:3000/auth/callback';

const getAccessToken = async (code) => {
  try {
    const params = new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      code: code,
      redirect_uri: REDIRECT_URI,
      grant_type: 'authorization_code',
      scope: 'https://graph.microsoft.com/.default',
    });

    const response = await fetch(
      `https://login.microsoftonline.com/${TENANT_ID}/oauth2/v2.0/token`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString()
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.access_token;
  } catch (error) {
    console.error('❌ Error getting access token:', error.message);
    throw error;
  }
};

const getUserInfo = async (accessToken) => {
  try {
    const response = await fetch('https://graph.microsoft.com/v1.0/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('❌ Error getting user info:', error.message);
    throw error;
  }
};

const syncUserToDatabase = async (microsoftUser, sessionToken, deviceId) => {
  try {
    const email = microsoftUser.userPrincipalName || microsoftUser.mail;
    const displayName = microsoftUser.displayName;

    const checkUser = await db.query(
      `SELECT "ID" FROM accesstbl WHERE LOWER("EmailAddress") = LOWER($1)`,
      [email]
    );

    if (checkUser.rows.length > 0) {
      // Update existing user
      await db.query(
        `UPDATE accesstbl 
         SET session_token = $1, device_id = $2, last_logged_in = CURRENT_TIMESTAMP, userstatus = 'Active'
         WHERE LOWER("EmailAddress") = LOWER($3)`,
        [sessionToken, deviceId, email]
      );
      console.log(`✅ Updated user: ${email}`);
    } else {
      // Create new user
      await db.query(
        `INSERT INTO accesstbl 
         ("EmailAddress", "username", "UserAccount", session_token, device_id, last_logged_in, userstatus, dateregistered)
         VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, 'Active', CURRENT_TIMESTAMP)`,
        [email, displayName, displayName, sessionToken, deviceId]
      );
      console.log(`✅ Created new user: ${email}`);
    }

    return { email, displayName };
  } catch (error) {
    console.error('❌ Error syncing user:', error.message);
    throw error;
  }
};

const validateSessionToken = async (email, sessionToken) => {
  try {
    const result = await db.query(
      `SELECT session_token, last_logged_in FROM accesstbl 
       WHERE LOWER("EmailAddress") = LOWER($1) AND userstatus = 'Active'`,
      [email]
    );

    if (result.rows.length === 0) return false;

    const user = result.rows[0];
    return user.session_token === sessionToken;
  } catch (error) {
    console.error('❌ Error validating session token:', error.message);
    return false;
  }
};

export { getAccessToken, getUserInfo, syncUserToDatabase, validateSessionToken };
