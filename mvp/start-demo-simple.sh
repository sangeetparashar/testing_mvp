#!/bin/bash

echo "🚀 Starting Momento MVP Demo (Simple Version)..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "📦 Installing dependencies..."

# Install auth service dependencies
echo "Installing auth service dependencies..."
cd services/auth-service
npm install --silent
cd ../..

# Install token service dependencies
echo "Installing token service dependencies..."
cd services/token-service
npm install --silent
cd ../..

# Install trade service dependencies
echo "Installing trade service dependencies..."
cd services/trade-service
npm install --silent
cd ../..

echo "✅ Dependencies installed!"
echo ""
echo "🔧 To start the demo, run these commands in separate terminals:"
echo ""
echo "Terminal 1 - Auth Service:"
echo "  cd mvp/services/auth-service && npm run dev"
echo ""
echo "Terminal 2 - Token Service:"
echo "  cd mvp/services/token-service && npm run dev"
echo ""
echo "Terminal 3 - Trade Service:"
echo "  cd mvp/services/trade-service && npm run dev"
echo ""
echo "Terminal 4 - Test the services:"
echo "  cd mvp && node test-demo.js"
echo ""
echo "Terminal 5 - Mobile App (optional):"
echo "  cd mvp/mobile && npm start"
echo ""
echo "🌐 Service URLs:"
echo "   Auth Service:    http://localhost:3001"
echo "   Token Service:   http://localhost:3002"
echo "   Trade Service:   http://localhost:3003"
echo ""
echo "🧪 Test the demo:"
echo "   node test-demo.js" 