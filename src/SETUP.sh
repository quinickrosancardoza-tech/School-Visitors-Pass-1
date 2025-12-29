#!/bin/bash

# Initao College Visitor Pass System - Vue 3 Setup Script
# This script helps you set up and run the Vue 3 version of the project

echo "🎓 Initao College Visitor Pass System - Vue 3"
echo "=============================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo "Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v)
echo "✅ Node.js version: $NODE_VERSION"
echo ""

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed!"
    exit 1
fi

NPM_VERSION=$(npm -v)
echo "✅ npm version: $NPM_VERSION"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "✅ Dependencies installed successfully!"
echo ""

# Create assets directory if it doesn't exist
if [ ! -d "src/assets" ]; then
    echo "📁 Creating assets directory..."
    mkdir -p src/assets
    echo "✅ Assets directory created"
    echo "⚠️  Please add your logo.png to src/assets/"
    echo ""
fi

# Show next steps
echo "🚀 Setup Complete!"
echo ""
echo "Next steps:"
echo "  1. Start development server:"
echo "     npm run dev"
echo ""
echo "  2. Open browser to: http://localhost:5173"
echo ""
echo "  3. Test login credentials:"
echo "     - Admin: admin / admin"
echo "     - Guard: guard / guard"
echo ""
echo "  4. Check README.md for more information"
echo ""
echo "📚 Documentation:"
echo "  - README.md - Main documentation"
echo "  - VUE_QUICK_START.md - Conversion guide"
echo "  - CONVERSION_COMPLETE_SUMMARY.md - Status & roadmap"
echo ""
echo "Happy coding! 🎉"
