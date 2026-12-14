@echo off
rem SSCLHD28 production build (Deno) — output in dist\
cd /d "%~dp0"
where deno >nul 2>&1
if %ERRORLEVEL%==0 (
  if not exist "node_modules\astro\package.json" deno install
  deno task build
) else (
  set "NODEDIR=C:\Users\Fluxenite\AppData\Local\Temp\opencode\node-v22.24.0-win-x64"
  if exist "%NODEDIR%\node.exe" set "PATH=%NODEDIR%;%PATH%"
  if not exist "node_modules\.bin\astro.cmd" call npm install
  call npm run build
)
pause
