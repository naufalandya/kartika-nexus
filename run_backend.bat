@echo off
echo ============================================================
echo   [RUNNING] KARTIKA NEXUS: FastAPI & DuckDB Backend
echo ============================================================
cd /d "%~dp0backend"
python -m uvicorn main:app --host 127.0.0.1 --port 8088 --reload
pause
