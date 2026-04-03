#!/bin/bash

# NBA Regression Model - All-in-One Setup Script
# This script sets up both backend and frontend

echo "🏀 NBA Regression Model - Setup Script"
echo "======================================"
echo ""

# Check Python
echo "✓ Checking Python..."
if ! command -v python3 &> /dev/null; then
    echo "✗ Python 3 not found. Please install Python 3.8+"
    exit 1
fi
echo "  Found Python: $(python3 --version)"

# Check Node
echo "✓ Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo "✗ Node.js not found. Please install Node.js 14+"
    exit 1
fi
echo "  Found Node: $(node --version)"

echo ""
echo "📦 Setting up Backend..."
cd backend

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "  Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies
echo "  Installing Python dependencies..."
pip install -q -r requirements.txt

echo "✓ Backend setup complete!"

echo ""
echo "📦 Setting up Frontend..."
cd ../frontend

# Install npm dependencies
echo "  Installing Node dependencies..."
npm install -q

echo "✓ Frontend setup complete!"

echo ""
echo "======================================"
echo "✓ Setup complete!"
echo ""
echo "To start the application:"
echo "  1. Terminal 1 (Backend):"
echo "     cd backend"
echo "     source venv/bin/activate  # On Windows: venv\\Scripts\\activate"
echo "     python app.py"
echo ""
echo "  2. Terminal 2 (Frontend):"
echo "     cd frontend"
echo "     npm start"
echo ""
echo "Then open http://localhost:3000 in your browser"
echo ""
