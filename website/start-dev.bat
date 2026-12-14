@echo off
rem SSCLHD28 dev launcher (Deno) — prepares notes, then starts Astro dev server
cd /d "%~dp0"
where deno >nul 2>&1
if %ERRORLEVEL%==0 (
  if not exist "node_modules\astro\package.json" deno install
  deno task dev
) else (
  set "NODEDIR=C:\Users\Fluxenite\AppData\Local\Temp\opencode\node-v22.24.0-win-x64"
  if exist "%NODEDIR%\node.exe" set "PATH=%NODEDIR%;%PATH%"
  if not exist "node_modules\.bin\astro.cmd" call npm install
  call npm run dev
)
pause
