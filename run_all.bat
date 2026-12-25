@echo off
echo ============================================================
echo   🛡️ LAUNCHING KARTIKA NEXUS C5ISR DEFENSE PLATFORM
echo   Pusat Siber TNI Angkatan Darat (PUSSIBERAD)
echo ============================================================

start "KARTIKA NEXUS - Backend" cmd /k "%~dp0run_backend.bat"
timeout /t 2 /nobreak >nul
start "KARTIKA NEXUS - Web UI" cmd /k "%~dp0run_frontend.bat"

echo.
echo [OK] Backend and Frontend launched in parallel!
echo [UI] Open your browser at: http://localhost:5173
echo.
pause
