@echo off
setlocal EnableExtensions

set "ROOT=%~dp0.."
set "SQL=%ROOT%\backend\scripts\seed_zyfy_demo.sql"

if not exist "%SQL%" (
  echo [seed] SQL file not found: %SQL%
  exit /b 1
)

docker ps --format "{{.Names}}" | findstr /i "db-center-template-pg" >nul
if errorlevel 1 (
  echo [seed] docker container db-center-template-pg not running, skip seeding.
  exit /b 0
)

echo [seed] applying demo seed...
type "%SQL%" | docker exec -i db-center-template-pg psql -U postgres -d test
if errorlevel 1 (
  echo [seed] seed failed.
  exit /b 1
)

echo [seed] demo seed completed.
exit /b 0
