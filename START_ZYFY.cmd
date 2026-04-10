@echo off
setlocal EnableExtensions EnableDelayedExpansion

set "ROOT=%~dp0"
cd /d "%ROOT%"

set "FRONTEND_PORT=43127"
set "BACKEND_PORT=19878"

echo [ZYFY] running auto prepare...
call scripts\auto_prepare.cmd
if errorlevel 1 (
  echo [ZYFY] auto_prepare failed.
  pause
  exit /b 1
)

if exist "backend\config\services.toml" (
  for /f "tokens=3" %%P in ('findstr /R /C:"^port *= *[0-9][0-9]*" "backend\config\services.toml"') do (
    set "BACKEND_PORT=%%P"
    goto :PORT_OK
  )
)
:PORT_OK

echo [ZYFY] seeding local demo data (if docker db is running)...
call scripts\seed_zyfy_demo.cmd
if errorlevel 1 (
  echo [ZYFY] demo seed failed.
  pause
  exit /b 1
)

where pnpm >nul 2>nul
if errorlevel 1 (
  echo [ZYFY] pnpm not found in PATH.
  pause
  exit /b 1
)

where cargo >nul 2>nul
if errorlevel 1 (
  echo [ZYFY] cargo not found in PATH.
  pause
  exit /b 1
)

echo [ZYFY] forcing real backend mode (VITE_ENABLE_MOCK=false)...
set "VITE_ENABLE_MOCK=false"

echo [ZYFY] building frontend...
call pnpm -C frontend/apps/web build
if errorlevel 1 (
  echo [ZYFY] frontend build failed.
  pause
  exit /b 1
)

echo [ZYFY] cleaning occupied ports (!FRONTEND_PORT!/!BACKEND_PORT!)...
for %%P in (!FRONTEND_PORT! !BACKEND_PORT!) do (
  powershell -NoProfile -Command "$conn=Get-NetTCPConnection -LocalPort %%P -State Listen -ErrorAction SilentlyContinue; if($conn){$conn | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }}"
)

echo [ZYFY] starting backend (Rust web-server on !BACKEND_PORT!)...
start "ZYFY Backend" /D "%ROOT%backend" cmd /k "cargo run -p web-server"

echo [ZYFY] starting frontend preview on !FRONTEND_PORT!...
start "ZYFY Frontend Preview" /D "%ROOT%" cmd /k "set VITE_ENABLE_MOCK=false&&pnpm -C frontend/apps/web preview --host 0.0.0.0 --port !FRONTEND_PORT! --strictPort"

timeout /t 8 /nobreak >nul
start "" "http://localhost:!FRONTEND_PORT!/login"

echo.
echo [ZYFY] started.
echo [ZYFY] Backend:  http://localhost:!BACKEND_PORT!
echo [ZYFY] Frontend: http://localhost:!FRONTEND_PORT!/login
pause
