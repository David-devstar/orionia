@echo off
echo Stopping any process using port 5173...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5173') do (
    echo Killing process %%a
    taskkill /f /pid %%a >nul 2>&1
)
echo Starting development server on port 5173...
npm run dev