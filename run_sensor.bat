@echo off
echo ============================================================
echo   [RUNNING] KARTIKA-SENSOR: Rust Ingestion Engine
echo ============================================================
cd /d "%~dp0kartika-sensor"
cargo run --release
pause
