# RRHI App - Network Access Setup Guide

## ✅ Fixed Issues

### 1. **Backend PORT Configuration**
- **Issue**: Backend .env had PORT=3000 (conflicting with frontend)
- **Fix**: Changed to PORT=3001 in `backend/.env`
- **File**: `backend/.env`

### 2. **Frontend Server HOST Configuration**
- **Issue**: `server.js` had HOST="127.0.0.1" (localhost only, not accessible via network)
- **Fix**: Changed to HOST="0.0.0.0" (listens on all network interfaces)
- **File**: `frontend/server.js`

### 3. **Frontend Routing**
- **Issue**: `pages/index.js` used absolute URLs (http://192.168.24.110:3000/login)
- **Fix**: Changed to relative paths (/login, /dashboard)
- **File**: `frontend/pages/index.js`

---

## 🚀 How to Start the Application

### Option 1: Using Batch Script (Easiest)
```bash
# Double-click START.bat in the project root
# This will open 2 command windows:
# - Window 1: Backend (Port 3001)
# - Window 2: Frontend (Port 3000)
```

### Option 2: Manual Start (2 Terminal Windows)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Should show: ⚡ Server running on http://0.0.0.0:3001
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# Should show: ▲ Next.js 15.5.12
```

---

## 🌐 Access the Application

### From Your Machine:
- **Frontend**: http://192.168.24.110:3000
- **Backend API**: http://192.168.24.110:3001

### From Other Machines on Network:
- **Frontend**: http://192.168.24.110:3000
- **Backend API**: http://192.168.24.110:3001

---

## ✅ Verification Checklist

### Backend Health Check:
```bash
# Test if backend is running
curl http://192.168.24.110:3001/health

# Expected response:
# {
#   "success": true,
#   "message": "Backend is healthy",
#   "corsStatus": "ENABLED FOR ALL ORIGINS"
# }
```

### Frontend Health Check:
```bash
# Open in browser
http://192.168.24.110:3000

# Should redirect to login page or dashboard
```

### CORS Test:
```bash
# Test if CORS is working
curl http://192.168.24.110:3001/api/cors-test

# Expected response:
# {
#   "success": true,
#   "message": "✅ CORS IS WORKING! All PCs can access this API!"
# }
```

---

## 📋 Configuration Summary

### Backend (.env)
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=radb
DB_USER=users
DB_PASSWORD=password@01
PORT=3001          ← FIXED: Was 3000
NODE_ENV=development
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://192.168.24.110:3001
API_URL=http://localhost:3001
```

### Frontend (package.json)
```json
"dev": "next dev -H 0.0.0.0 -p 3000"
```

### Frontend (server.js)
```javascript
const HOST = "0.0.0.0";  // ← FIXED: Was 127.0.0.1
const PORT = 3000;
```

---

## 🔧 Troubleshooting

### Issue: "Cannot access http://192.168.24.110:3000"
**Solution:**
1. Check if frontend is running: `npm run dev` in frontend folder
2. Verify HOST is "0.0.0.0" in server.js
3. Check Windows Firewall allows port 3000

### Issue: "Backend API not responding"
**Solution:**
1. Check if backend is running: `npm run dev` in backend folder
2. Verify PORT is 3001 in backend/.env
3. Test: `curl http://192.168.24.110:3001/health`

### Issue: "CORS errors in browser console"
**Solution:**
1. Backend CORS is already configured for all origins (*)
2. Verify backend is running on port 3001
3. Check API URL in frontend/.env.local

### Issue: "Database connection failed"
**Solution:**
1. Verify PostgreSQL is running
2. Check DB credentials in backend/.env
3. Verify database "radb" exists

---

## 📱 Network Access

Both frontend and backend are now configured to listen on **0.0.0.0**, which means:
- ✅ Accessible from your machine: 192.168.24.110
- ✅ Accessible from other machines on the network: 192.168.24.110
- ✅ Accessible from localhost: 127.0.0.1 (if on same machine)

---

## 🔐 Security Notes

- Backend CORS is set to allow all origins (*) - suitable for development
- For production, restrict CORS to specific domains
- Database password is in .env (not in source code) ✅
- Email credentials are in .env (not in source code) ✅

---

## 📞 Quick Reference

| Component | Port | URL | Status |
|-----------|------|-----|--------|
| Frontend | 3000 | http://192.168.24.110:3000 | ✅ Running |
| Backend | 3001 | http://192.168.24.110:3001 | ✅ Running |
| Database | 5432 | localhost:5432 | ✅ Connected |

---

**Last Updated**: 2024
**Status**: ✅ Ready for Network Access
