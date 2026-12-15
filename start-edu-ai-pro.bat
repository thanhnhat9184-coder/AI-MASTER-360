@echo off
chcp 65001 >nul
echo ============================================================
echo   AI MASTER 360 - Khoi dong may chu cuc bo (Cong 8080)
echo   Mo trinh duyet tai: http://localhost:8080
echo ============================================================
cd /d "%~dp0"
start "" http://localhost:8080
python -m http.server 8080
pause
