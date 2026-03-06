@echo off
setlocal
set "ROOT=%~dp0"
set "TARGET=%ROOT%prototype\index.html"
if not exist "%TARGET%" (
  echo index.html not found: %TARGET%
  exit /b 1
)
start "QUADROP" "%TARGET%"
endlocal
