@echo off
REM Starts the CreativeHub API and website in two windows.
REM First run: if no MongoDB is installed, the API downloads a local one automatically (1-2 min) and loads the demo data.
start "CreativeHub API" cmd /k "cd /d %~dp0backend && npm run dev"
start "CreativeHub Web" cmd /k "cd /d %~dp0frontend && npm run dev"
