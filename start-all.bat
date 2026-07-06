@echo off
echo Starting ML Service...
start "ML Service" cmd /k "cd /d "%~dp0ml-service" && python app.py"

echo Starting Backend...
start "Backend" cmd /k "cd /d "%~dp0backend" && npm run dev"

echo Waiting for backend to be ready...
:WAIT
timeout /t 2 /nobreak >nul
curl -s http://localhost:5001/api/health >nul 2>&1
if errorlevel 1 goto WAIT

echo Backend ready! Starting Frontend...
start "Frontend" cmd /k "cd /d "%~dp0frontend" && npm start"

echo All services launched!
echo Backend  -> http://localhost:5001
echo Frontend -> http://localhost:3000
