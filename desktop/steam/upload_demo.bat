@echo off
rem Upload the demo build to Steam with SteamPipe.
rem 1. Put steamcmd.exe (from the Steamworks SDK: tools\ContentBuilder\builder) in this folder or on PATH.
rem 2. Unzip CanYouFixHer-Demo-Windows.zip and copy what is INSIDE CanYouFixHer-Demo-win32-x64 into the "content" folder here.
rem 3. Replace DEMO_APP_ID and DEMO_DEPOT_ID in app_build_demo.vdf with the numbers from Steamworks.
rem 4. Run this file and type your Steam username when asked (Steam Guard will ask for a code the first time).
cd /d "%~dp0"
if not exist content\CanYouFixHer-Demo.exe (
  echo content\CanYouFixHer-Demo.exe not found. Copy the unzipped game files into the content folder first.
  pause
  exit /b 1
)
set /p STEAMUSER=Steam username: 
steamcmd +login %STEAMUSER% +run_app_build "%~dp0app_build_demo.vdf" +quit
echo.
echo Done. Now open Steamworks ^> your demo app ^> SteamPipe ^> Builds and set the new build live on the default branch.
pause
