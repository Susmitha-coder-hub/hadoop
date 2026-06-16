@echo off
title WareIQ - Start All Servers

echo.
echo  ==========================================
echo   WareIQ - Starting All Services
echo  ==========================================
echo.

:: Django Backend (port 8000)
echo [1/5] Starting Django Backend on port 8000...
start "Django Backend" cmd /k "cd /d E:\SWM\smart-warehouse-management-system\backend-django && python manage.py runsslserver 0.0.0.0:8000"
timeout /t 2 /nobreak >nul

:: FastAPI IoT Service (port 8001)
echo [2/5] Starting FastAPI IoT Service on port 8001...
start "FastAPI Service" cmd /k "cd /d E:\SWM\smart-warehouse-management-system\backend-fastapi && uvicorn main:app --reload --port 8001"
timeout /t 2 /nobreak >nul

:: ML Service (port 8002)
echo [3/5] Starting ML Service on port 8002...
start "ML Service" cmd /k "cd /d E:\SWM\smart-warehouse-management-system\ml-service && uvicorn main:app --reload --port 8002"
timeout /t 2 /nobreak >nul

:: Realtime Node Server (port 5000)
echo [4/5] Starting Realtime Node Server on port 5000...
start "Realtime Server" cmd /k "cd /d E:\SWM\smart-warehouse-management-system\realtime-server && node server.js"
timeout /t 2 /nobreak >nul

:: Frontend Vite (port 5173)
echo [5/5] Starting Frontend on port 5173...
start "Frontend" cmd /k "cd /d E:\SWM\smart-warehouse-management-system\frontend && npm.cmd run dev"

echo.
echo  ==========================================
echo   All services started!
echo.
echo   Django   -^> https://localhost:8000
echo   FastAPI  -^> http://localhost:8001
echo   ML       -^> http://localhost:8002
echo   Realtime -^> http://localhost:5000
echo   Frontend -^> http://localhost:5173
echo  ==========================================
echo.
pause
