#!/bin/bash

# MediSync Frontend - Quick Start Script

echo "🏥 MediSync - Healthcare UI Setup"
echo "=================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 14.0 or higher."
    exit 1
fi

echo "✅ Node.js version: $(node -v)"
echo "✅ NPM version: $(npm -v)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully!"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "🎨 Setting up Tailwind CSS..."

# Create .env file if it doesn't exist
if [ ! -f .env.local ]; then
    cp .env.example .env.local
    echo "✅ Environment file created"
fi

echo ""
echo "🚀 Starting development server..."
echo ""
echo "The application will open at: http://localhost:3000"
echo ""
echo "Available commands:"
echo "  npm start    - Start development server"
echo "  npm build    - Build for production"
echo "  npm test     - Run tests"
echo ""

npm start
