## Microsoft Authenticator Integration - Complete Implementation

### 🔐 Authentication Flow

```
User Login
    ↓
1. Email Entry (OTP Send)
    ↓
2. Check TOTP Status
    ├─ If TOTP Enabled → Skip OTP, go to step 3
    └─ If TOTP Disabled → Send OTP via email
    ↓
3. Microsoft Authenticator Code Entry (TOTP)
    ↓
4. Verify Code (6-digit, 30-second window)
    ↓
5. Login Success → Set lastLoginTime
    ↓
6. Dashboard Access
```

### ⏱️ Brute Force Protection - Microsoft Authenticator (5-minute delays)

**OTP (Email) - 15-minute lockout:**
- Attempt 1-2: No delay
- Attempt 3: 60-second delay
- Attempt 4: 300-second (5-minute) delay
- Attempt 5: 900-second (15-minute) delay
- Attempt 6+: 15-minute account lockout

**TOTP (Microsoft Authenticator) - 5-minute lockout:**
- Attempt 1-2: No delay
- Attempt 3: 60-second delay
- Attempt 4: 300-second (5-minute) delay
- Attempt 5+: 5-minute account lockout

### 📋 Implementation Files

#### Middleware
- `backend/middleware/rateLimit.middleware.js` - OTP rate limiting (15-min lockout)
- `backend/middleware/totpRateLimit.middleware.js` - TOTP rate limiting (5-min lockout)
- `backend/middleware/auditLog.middleware.js` - Audit logging for all auth events
- `backend/middleware/auth.middleware.js` - Token validation

#### Routes
- `backend/routes/auth.routes.js` - OTP send/verify with rate limiting
- `backend/routes/totp.routes.js` - TOTP setup/verify/disable with rate limiting

#### Frontend
- `frontend/pages/login.js` - Login UI with OTP and TOTP steps
- `frontend/src/components/layouts/MainLayout.js` - 90-day session check
- `frontend/src/components/modules/Dashboard/TwoFASettings.js` - TOTP setup/disable

### 🔒 Security Features

#### 1. Rate Limiting
- ✅ Progressive delays prevent brute force
- ✅ IP-based and email-based lockouts
- ✅ Separate limits for OTP (15m) and TOTP (5m)
- ✅ Automatic unlock after timeout

#### 2. Generic Error Messages
- ✅ "Invalid entry" instead of "email not found"
- ✅ "Invalid code" instead of "TOTP not enabled"
- ✅ Prevents username enumeration

#### 3. Audit Logging
- ✅ All login attempts logged (success/failure)
- ✅ Account lockouts logged with reason
- ✅ TOTP setup/disable logged
- ✅ Timestamp, email, IP recorded
- ✅ Logs stored in `backend/logs/auth.log`

#### 4. Session Management
- ✅ 90-day session expiry
- ✅ lastLoginTime tracked in localStorage
- ✅ Force re-auth with TOTP only (no email OTP)
- ✅ Automatic redirect to login

#### 5. TOTP Security
- ✅ Time-based codes (30-second window)
- ✅ QR code for Microsoft Authenticator
- ✅ Manual entry key backup
- ✅ Setup requires verification
- ✅ Disable requires current code

### 📊 Rate Limiting Flow

```
OTP Attempt
    ↓
Check IP Lockout → If locked, reject
    ↓
Check Email Lockout → If locked, reject
    ↓
Record Failed Attempt
    ↓
Attempt Count:
├─ 1-2: Allow retry
├─ 3: 60s delay
├─ 4: 300s (5m) delay
├─ 5: 900s (15m) delay
└─ 6+: 15m lockout

TOTP Attempt
    ↓
Check Email Lockout → If locked, reject
    ↓
Record Failed Attempt
    ↓
Attempt Count:
├─ 1-2: Allow retry
├─ 3: 60s delay
├─ 4: 300s (5m) delay
└─ 5+: 5m lockout
```

### 🚀 Usage Examples

#### OTP Send (with rate limiting)
```javascript
POST /api/otp/send
{
  "email": "user@example.com"
}

Response (Success):
{
  "message": "OTP sent to your email. Please check."
}

Response (Rate Limited):
{
  "success": false,
  "message": "Too many attempts. Try again in 60 seconds."
}
```

#### TOTP Verify (with rate limiting)
```javascript
POST /api/totp/verify
{
  "email": "user@example.com",
  "totpToken": "123456"
}

Response (Success):
{
  "success": true,
  "message": "✅ TOTP verified successfully"
}

Response (Rate Limited):
{
  "success": false,
  "message": "Too many attempts. Try again in 300 seconds."
}
```

### 📝 Audit Log Format

```json
{
  "timestamp": "2024-01-15T10:30:45.123Z",
  "event": "LOGIN_SUCCESS",
  "email": "user@example.com",
  "ip": "192.168.1.100",
  "reason": ""
}

{
  "timestamp": "2024-01-15T10:30:30.456Z",
  "event": "LOGIN_FAILED",
  "email": "user@example.com",
  "ip": "192.168.1.100",
  "reason": "Delay: 60s"
}

{
  "timestamp": "2024-01-15T10:30:15.789Z",
  "event": "ACCOUNT_LOCKOUT",
  "email": "user@example.com",
  "ip": "192.168.1.100",
  "reason": "Device limit exceeded"
}

{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "event": "TOTP_SETUP",
  "email": "user@example.com",
  "ip": "192.168.1.100",
  "reason": "enabled"
}
```

### ✅ Security Checklist

| Feature | Status | Details |
|---------|--------|---------|
| OTP Rate Limiting | ✅ | 15-minute lockout after 6 attempts |
| TOTP Rate Limiting | ✅ | 5-minute lockout after 5 attempts |
| Progressive Delays | ✅ | 60s → 300s → 900s → lockout |
| Generic Error Messages | ✅ | No username enumeration |
| Audit Logging | ✅ | All events logged with timestamp/IP |
| 90-Day Session Expiry | ✅ | Force re-auth with TOTP only |
| TOTP Setup Verification | ✅ | Requires valid code |
| TOTP Disable Verification | ✅ | Requires current code |
| IP-Based Lockout | ✅ | Prevents distributed attacks |
| Email-Based Lockout | ✅ | Prevents account-specific attacks |

### 🔧 Configuration

To adjust rate limiting, edit the middleware files:

**OTP Rate Limiting** (`backend/middleware/rateLimit.middleware.js`):
```javascript
const DELAY_SCHEDULE = [60, 300, 900]; // seconds
const FINAL_LOCKOUT = 15 * 60 * 1000; // 15 minutes
```

**TOTP Rate Limiting** (`backend/middleware/totpRateLimit.middleware.js`):
```javascript
const TOTP_DELAY_SCHEDULE = [60, 300]; // seconds
const TOTP_FINAL_LOCKOUT = 5 * 60 * 1000; // 5 minutes
```

### 📦 Dependencies

- `speakeasy` - TOTP token generation/verification
- `qrcode` - QR code generation for Microsoft Authenticator
- `express` - Web framework
- `dotenv` - Environment variables
- `pg` - PostgreSQL database

### 🚀 Deployment

1. Install dependencies:
   ```bash
   npm install speakeasy qrcode
   ```

2. Update `.env`:
   ```
   JWT_SECRET=your-secret-key-change-in-production
   PORT=3001
   ```

3. Ensure database has TOTP columns:
   ```sql
   ALTER TABLE accesstbl ADD COLUMN totp_secret VARCHAR(255);
   ALTER TABLE accesstbl ADD COLUMN totp_enabled BOOLEAN DEFAULT FALSE;
   ALTER TABLE accesstbl ADD COLUMN totp_setup_date TIMESTAMP;
   ```

4. Start backend:
   ```bash
   npm start
   ```

5. Test rate limiting:
   - Try 3+ failed OTP attempts → should see delays
   - Try 3+ failed TOTP attempts → should see delays
   - Check `backend/logs/auth.log` for audit trail
