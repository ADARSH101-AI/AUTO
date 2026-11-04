@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
    py main.py
) else (
    python main.py
)
echo.
echo The application has stopped. Any error appears above.
pause
