@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Node.js belum terpasang. Unduh versi LTS dari https://nodejs.org lalu jalankan lagi. & pause & exit /b)
if not exist node_modules call npm install || (echo Instalasi gagal. & pause & exit /b)
call npm run dev -- --host --open
pause
