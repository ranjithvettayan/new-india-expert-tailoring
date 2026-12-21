@echo off
REM ---------------------------------------------------------------
REM  New India Expert Tailoring - start the site on this computer
REM  Double-click this file, then open http://localhost:8000
REM ---------------------------------------------------------------
cd /d "%~dp0"
set PORT=8000
if not "%~1"=="" set PORT=%~1

where py >nul 2>nul && (set PY=py) || (set PY=python)

%PY% --version >nul 2>nul
if errorlevel 1 (
  echo.
  echo   Python 3 was not found on this computer.
  echo   Install it from https://www.python.org/downloads/
  echo   Tick "Add Python to PATH" during setup, then run this again.
  echo.
  pause
  exit /b 1
)

echo.
echo   New India Expert Tailoring
echo   -----------------------------------------
echo   Open:  http://localhost:%PORT%
echo   Stop:  press Ctrl+C
echo.
start "" http://localhost:%PORT%
%PY% serve.py %PORT%
pause
