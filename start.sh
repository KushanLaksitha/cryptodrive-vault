#!/bin/bash

# CryptoDrive Vault - Quick Start Script
# This script helps set up and run the application

echo "======================================"
echo "  CryptoDrive Vault - Quick Start"
echo "======================================"
echo ""

# Check Python version
echo "Checking Python version..."
python3 --version

if [ $? -ne 0 ]; then
    echo "❌ Python 3 is not installed. Please install Python 3.8 or higher."
    exit 1
fi

echo "✅ Python found"
echo ""

# Check if client_secrets.json exists
if [ ! -f "client_secrets.json" ]; then
    echo "❌ client_secrets.json not found!"
    echo ""
    echo "Please follow these steps:"
    echo "1. Go to https://console.cloud.google.com/"
    echo "2. Create a new project or select existing one"
    echo "3. Enable Google Drive API"
    echo "4. Create OAuth 2.0 credentials (Web application)"
    echo "5. Download the JSON file and save as 'client_secrets.json'"
    echo ""
    echo "See README.md for detailed instructions."
    exit 1
fi

echo "✅ client_secrets.json found"
echo ""

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
    echo "✅ Virtual environment created"
else
    echo "✅ Virtual environment already exists"
fi
echo ""

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

if [ $? -ne 0 ]; then
    echo "❌ Failed to activate virtual environment"
    exit 1
fi

echo "✅ Virtual environment activated"
echo ""

# Install dependencies
echo "Installing dependencies..."
pip install -r requirements.txt

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed"
echo ""

# Generate secret key if .env doesn't exist
if [ ! -f ".env" ]; then
    echo "Generating secret key..."
    SECRET_KEY=$(python3 -c "import secrets; print(secrets.token_hex(32))")
    echo "SECRET_KEY=$SECRET_KEY" > .env
    echo "FLASK_ENV=development" >> .env
    echo "✅ .env file created with secret key"
else
    echo "✅ .env file already exists"
fi
echo ""

# Run the application
echo "======================================"
echo "  Starting CryptoDrive Vault..."
echo "======================================"
echo ""
echo "🚀 Application will start on http://localhost:5000"
echo "📝 Press Ctrl+C to stop the server"
echo ""

python app.py