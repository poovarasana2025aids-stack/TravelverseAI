@echo off
echo ============================================
echo   TourSphere AI - SIH Problem Statement 1591
echo   Intelligent Tourism Ecosystem
echo ============================================

echo Killing old processes on ports 3000, 5001, 8000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5001 :8000 :3000" ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1

echo.
echo [1/3] Starting ML Service (port 8000)...
start "ML Service" cmd /k "cd /d "%~dp0ml-service" && python app.py"

echo [2/3] Starting Backend (port 5001)...
start "Backend" cmd /k "cd /d "%~dp0backend" && node src/server.js"

echo [3/3] Starting Frontend (port 3000)...
start "Frontend" cmd /k "cd /d "%~dp0frontend" && npm start"

echo.
echo ============================================
echo   All 3 services launching:
echo   ML Service  -> http://localhost:8000/health
echo   Backend     -> http://localhost:5001/api/health
echo   Frontend    -> http://localhost:3000
echo ============================================
echo.
echo   12 AI Modules Active:
echo   M1  AI Trip Planner      -> /planner
echo   M2  Hotel Intelligence   -> /hotel-intel
echo   M3  Tourist Flow         -> /tourist-flow
echo   M4  Hidden Gems          -> /hidden-gems
echo   M6  Demand Predictor     -> /demand-predictor
echo   M7  Crowd Predictor      -> /crowd
echo   M8  Safety Assistant     -> /safety
echo   M9  Nearby Spots         -> /directions
echo   M10 Local Marketplace    -> /marketplace
echo   M11 Eco Dashboard        -> /sustainability
echo   M12 Gov Analytics        -> /gov-dashboard
echo   AI  TourSphere Chatbot   -> floating button
echo ============================================
pause
