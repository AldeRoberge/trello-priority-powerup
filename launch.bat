@echo off
rem Starts the local dev server (https://localhost:8443, live reload). Set PORT to change it.
cd /d "%~dp0"
if "%PORT%"=="" set PORT=8443
if not exist node_modules\.bin call npm install
where node >nul 2>nul || (echo Node.js 18+ est requis: https://nodejs.org & pause & exit /b 1)
netstat -ano | findstr /R /C:":%PORT% .*LISTENING" >nul 2>nul && (echo Le port %PORT% est deja utilise. & pause & exit /b 1)
node scripts\dev-server.js
if errorlevel 1 pause
