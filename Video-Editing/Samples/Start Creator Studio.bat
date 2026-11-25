@echo off
setlocal
cd /d "%~dp0"

where py >nul 2>nul
if not errorlevel 1 goto use_py

where python >nul 2>nul
if errorlevel 1 goto missing_python

start "" /b python -m http.server 8000 --bind 127.0.0.1
goto open_studio

:use_py
start "" /b py -m http.server 8000 --bind 127.0.0.1

:open_studio
timeout /t 2 /nobreak >nul
start "" "http://localhost:8000/?studio=1"
echo Creator Studio is open in your browser.
echo Keep this window open while you use it. Close it to stop the local server.
pause >nul
exit /b

:missing_python
echo Python was not found. Install Python, then double-click this file again.
pause
