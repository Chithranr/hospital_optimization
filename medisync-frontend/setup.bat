@echo off
REM MediSync Frontend - Quick Start Script for Windows

echo.
echo 🏥 MediSync - Healthcare UI Setup
echo ==================================
echo.

REM Check if Node.js is installed
node -v >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 14.0 or higher.
    pause
    exit /b 1
)

echo ✅ Node.js version:
node -v
echo ✅ NPM version:
npm -v
echo.

REM Install dependencies
echo 📦 Installing dependencies...
call npm install

if errorlevel 1 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully!
echo.

REM Create .env file if it doesn't exist
if not exist ".env.local" (
    copy .env.example .env.local
    echo ✅ Environment file created
)

echo.
echo 🎨 Setting up Tailwind CSS...
echo.
echo 🚀 Starting development server...
echo.
echo The application will open at: http://localhost:3000
echo.
echo Available commands:
echo   npm start    - Start development server
echo   npm build    - Build for production
echo   npm test     - Run tests
echo.

call npm start
pause
