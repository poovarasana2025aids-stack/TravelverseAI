@echo off
echo ========================================
echo   TourIQ - Tourism Intelligence System
echo ========================================

echo [1/2] Starting Backend on port 5001...
start "TourIQ Backend" cmd /k "cd /d "%~dp0backend" && npm run dev"

echo Waiting for backend to be ready...
:WAIT
timeout /t 2 /nobreak >nul
curl -s http://localhost:5001/api/health >nul 2>&1
if errorlevel 1 goto WAIT

echo [2/2] Backend ready! Starting Frontend on port 3000...
start "TourIQ Frontend" cmd /k "cd /d "%~dp0frontend" && npm start"

echo.
echo Both services launched!
echo Backend  -> http://localhost:5001
echo Frontend -> http://localhost:3000
echo.
