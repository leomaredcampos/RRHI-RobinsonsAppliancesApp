import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import pool from './database.js';

export const setupTotpForUser = async (email) => {
  const secret = speakeasy.generateSecret({
    name: `RRHI (${email})`,
    issuer: 'RRHI',
    length: 32,
  });

  const qrCode = await QRCode.toDataURL(secret.otpauth_url);

  return {
    secret: secret.base32,
    qrCode,
    manualEntryKey: secret.base32,
  };
};

export const verifyTotpToken = (secret, token) => {
  return speakeasy.totp.verify({
    secret: secret,
    encoding: 'base32',
    token: token,
    window: 3, // 3-minute window (3 * 30-second intervals = 90 seconds each side)
  });
};

export const enableTotpForUser = async (email, secret) => {
  await pool.query(
    `UPDATE accesstbl 
     SET totp_secret = $1, totp_enabled = true, totp_setup_date = NOW()
     WHERE LOWER("EmailAddress") = LOWER($2)`,
    [secret, email]
  );
};

export const disableTotpForUser = async (email) => {
  await pool.query(
    `UPDATE accesstbl 
     SET totp_secret = NULL, totp_enabled = false
     WHERE LOWER("EmailAddress") = LOWER($1)`,
    [email]
  );
};

export const getTotpStatus = async (email) => {
  const result = await pool.query(
    `SELECT totp_enabled, totp_setup_date FROM accesstbl 
     WHERE LOWER("EmailAddress") = LOWER($1)`,
    [email]
  );

  if (result.rows.length === 0) {
    return { enabled: false, setupDate: null };
  }

  return {
    enabled: result.rows[0].totp_enabled || false,
    setupDate: result.rows[0].totp_setup_date,
  };
};
