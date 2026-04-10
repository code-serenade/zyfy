@echo off
setlocal

where py >nul 2>nul
if %errorlevel%==0 (
  py -3 "%~dp0auto_prepare.py" %*
  exit /b %errorlevel%
)

where python >nul 2>nul
if %errorlevel%==0 (
  python "%~dp0auto_prepare.py" %*
  exit /b %errorlevel%
)

echo [auto_prepare] ERROR: python not found (py/python)
exit /b 127
