@echo off
REM Initao College Visitor Pass System - Vue 3 Setup Script
REM This script helps you set up and run the Vue 3 version of the project

echo.
echo ========================================
echo  Initao College Visitor Pass System
echo  Vue 3 Version Setup
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js is installed
node -v
echo.

REM Check if npm is installed
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] npm is not installed!
    pause
    exit /b 1
)

echo [OK] npm is installed
npm -v
echo.

REM Install dependencies
echo Installing dependencies...
echo Please wait...
echo.
call npm install

if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo [OK] Dependencies installed successfully!
echo.

REM Create assets directory if it doesn't exist
if not exist "src\assets" (
    echo Creating assets directory...
    mkdir src\assets
    echo [OK] Assets directory created
    echo [WARNING] Please add your logo.png to src\assets\
    echo.
)

REM Show next steps
echo ========================================
echo  Setup Complete!
echo ========================================
echo.
echo Next steps:
echo   1. Start development server:
echo      npm run dev
echo.
echo   2. Open browser to: http://localhost:5173
echo.
echo   3. Test login credentials:
echo      - Admin: admin / admin
echo      - Guard: guard / guard
echo.
echo   4. Check README.md for more information
echo.
echo Documentation:
echo   - README.md
echo   - VUE_QUICK_START.md
echo   - CONVERSION_COMPLETE_SUMMARY.md
echo.
echo Happy coding! 🎉
echo.
pause
