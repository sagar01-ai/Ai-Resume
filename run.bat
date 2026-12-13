@echo off
setlocal
echo ============================================
echo   Starting CareerPilot AI Servers...
echo ============================================

if not exist "%~dp0backend\venv\Scripts\python.exe" (
    echo [ERROR] backend\venv not found.
    echo Run: cd backend ^&^& python -m venv venv ^&^& venv\Scripts\pip install -r requirements.txt
    pause
    exit /b 1
)

if not exist "%~dp0frontend\node_modules" (
    echo [ERROR] frontend\node_modules not found.
    echo Run: cd frontend ^&^& npm install
    pause
    exit /b 1
)

cd /d "%~dp0backend"
start "CareerPilot AI Backend" cmd /k "call venv\Scripts\activate.bat && python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

cd /d "%~dp0frontend"
start "CareerPilot AI Frontend" cmd /k "npm run dev"

echo.
echo Servers spun up in separate windows!
echo It will take a few seconds to start.
echo.
for /f "tokens=14" %%a in ('ipconfig ^| findstr IPv4') do set _IP=%%a
echo -^> Access App (PC): http://localhost:5173
if defined _IP echo -^> Access App (Network): http://%_IP%:5173
echo -^> API Docs (PC): http://localhost:8000/docs
if defined _IP echo -^> API Docs (Network): http://%_IP%:8000/docs
echo.
echo Database: Uses MongoDB if running at MONGO_URI, or automatic local SQLite persistence otherwise.
echo AI Keys: Configure GROQ_API_KEY or OPENAI_API_KEY in backend\.env for live AI responses.
echo Press any key to exit this launcher...
pause >nul
