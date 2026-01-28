@echo off
REM CryptoDrive Vault - Quick Start Script for Windows

echo ======================================
echo   CryptoDrive Vault - Quick Start
echo ======================================
echo.

REM Check Python version
echo Checking Python version...
python --version
if errorlevel 1 (
    echo [X] Python is not installed. Please install Python 3.8 or higher.
    pause
    exit /b 1
)
echo [OK] Python found
echo.

REM Check if client_secrets.json exists
if not exist "client_secrets.json" (
    echo [X] client_secrets.json not found!
    echo.
    echo Please follow these steps:
    echo 1. Go to https://console.cloud.google.com/
    echo 2. Create a new project or select existing one
    echo 3. Enable Google Drive API
    echo 4. Create OAuth 2.0 credentials (Web application^)
    echo 5. Download the JSON file and save as 'client_secrets.json'
    echo.
    echo See README.md for detailed instructions.
    pause
    exit /b 1
)
echo [OK] client_secrets.json found
echo.

REM Create virtual environment if it doesn't exist
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
    echo [OK] Virtual environment created
) else (
    echo [OK] Virtual environment already exists
)
echo.

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat
echo [OK] Virtual environment activated
echo.

REM Install dependencies
echo Installing dependencies...
pip install -r requirements.txt
if errorlevel 1 (
    echo [X] Failed to install dependencies
    pause
    exit /b 1
)
echo [OK] Dependencies installed
echo.

REM Generate secret key if .env doesn't exist
if not exist ".env" (
    echo Generating secret key...
    python -c "import secrets; print('SECRET_KEY=' + secrets.token_hex(32))" > .env
    echo FLASK_ENV=development >> .env
    echo [OK] .env file created with secret key
) else (
    echo [OK] .env file already exists
)
echo.

REM Run the application
echo ======================================
echo   Starting CryptoDrive Vault...
echo ======================================
echo.
echo Application will start on http://localhost:5000
echo Press Ctrl+C to stop the server
echo.

python app.py