@echo off
title COA Lab 3 Project - Muhammad Muzamil Qamar FA23-BCS-287
cd /d %~dp0
echo ============================================================
echo  COA Lab #3 Project - Own Library + 1-Bit ALU
echo  Muhammad Muzamil Qamar ^| FA23-BCS-287 ^| Section C
echo ============================================================
echo.
echo  Starting backend server...
echo  Then open in browser:  http://localhost:8000
echo  Press Ctrl+C in this window to stop.
echo.
start "" http://localhost:8000
python backend\server.py
if errorlevel 1 (
  echo.
  echo  Python nahi mila. Python 3 install karein python.org se
  echo  aur install karte waqt "Add Python to PATH" tick karein.
  pause
)
