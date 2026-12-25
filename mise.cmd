@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\mise\wrapper.ps1" %*
exit /b %ERRORLEVEL%
