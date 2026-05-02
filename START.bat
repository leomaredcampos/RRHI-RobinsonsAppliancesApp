@echo off
echo.
echo ========================================
echo RRHI APP - STARTUP SCRIPT
echo ========================================
echo.
echo Starting Backend (Port 3001)...
echo Starting Frontend (Port 3000)...
echo.
echo Access the app at:
echo http://192.168.24.110:3000
echo.
echo ========================================
echo.

REM Start Backend in new window
start "RRHI Backend" cmd /k "cd backend && npm run dev"

REM Wait 3 seconds for backend to start
timeout /t 3 /nobreak

REM Start Frontend in new window
start "RRHI Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ✅ Both servers started!
echo.
echo Backend:  http://192.168.24.110:3001
echo Frontend: http://192.168.24.110:3000
echo.
pause
