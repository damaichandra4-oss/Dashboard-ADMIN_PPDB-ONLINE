@echo off
chcp 65001 >nul
title PPDB Online - Server Produksi
color 0A

echo.
echo  ╔══════════════════════════════════════════════════╗
echo  ║   🎓  PPDB ONLINE - SERVER PRODUKSI              ║
echo  ║       Satu Perintah - Satu Port (5000)           ║
echo  ╚══════════════════════════════════════════════════╝
echo.
echo  Memulai server...
echo  Setelah selesai, buka browser ke:
echo  http://localhost:5000
echo.

cd /d "%~dp0"
node scripts/start-prod.js

pause
