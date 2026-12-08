@echo off
chcp 65001 >nul
title PPDB Online - Development Mode
color 0B

echo.
echo  ╔══════════════════════════════════════════════════╗
echo  ║   🎓  PPDB ONLINE - DEVELOPMENT MODE             ║
echo  ║       Backend :5000  +  Frontend Vite :5173      ║
echo  ╚══════════════════════════════════════════════════╝
echo.

cd /d "%~dp0"
node scripts/start-dev.js

pause
