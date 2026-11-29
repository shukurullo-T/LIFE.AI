@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js topilmadi. Node.js 22.13 yoki yangiroq versiyasini o'rnating.
  pause
  exit /b 1
)
echo LIFE AI ishga tushmoqda. Ushbu oynani yopmang.
echo Brauzerda http://127.0.0.1:3000 manzilini oching.
start "" "http://127.0.0.1:3000"
node server/index.js
pause
