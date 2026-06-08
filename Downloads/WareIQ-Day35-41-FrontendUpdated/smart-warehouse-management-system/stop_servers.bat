@echo off
title WareIQ - Stop All Servers

echo.
echo  ==========================================
echo   WareIQ - Stopping All Services
echo  ==========================================
echo.

:: Kill Django (port 8000)
echo [1/5] Stopping Django Backend (port 8000)...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":8000" ^| find "LISTENING"') do taskkill /F /PID %%a >nul 2>&1
echo       Done.

:: Kill FastAPI IoT (port 8001)
echo [2/5] Stopping FastAPI IoT Service (port 8001)...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":8001" ^| find "LISTENING"') do taskkill /F /PID %%a >nul 2>&1
echo       Done.

:: Kill ML Service (port 8002)
echo [3/5] Stopping ML Service (port 8002)...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":8002" ^| find "LISTENING"') do taskkill /F /PID %%a >nul 2>&1
echo       Done.

:: Kill Realtime Server (port 5000)
echo [4/5] Stopping Realtime Server (port 5000)...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":5000" ^| find "LISTENING"') do taskkill /F /PID %%a >nul 2>&1
echo       Done.

:: Kill Frontend (port 5173)
echo [5/5] Stopping Frontend (port 5173)...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":5173" ^| find "LISTENING"') do taskkill /F /PID %%a >nul 2>&1
echo       Done.

echo.
echo  ==========================================
echo   All WareIQ services stopped.
echo   Closing all terminal windows now...
echo  ==========================================
echo.

timeout /t 2 /nobreak >nul
taskkill /F /IM cmd.exe /T >nul 2>&1
