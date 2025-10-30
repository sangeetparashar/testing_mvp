#!/bin/bash

echo "🚀 Starting Momento MVP Demo..."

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
cd services/auth-service
npm install
cd ../..

# Install token service dependencies
cd services/token-service
npm install
cd ../..

# Install trade service dependencies
cd services/trade-service
npm install
cd ../..

# Install mobile app dependencies
cd mobile
npm install
cd ..

echo "🔧 Starting services..."

# Start auth service
echo "🔐 Starting Auth Service (port 3001)..."
cd services/auth-service
npm run dev &
AUTH_PID=$!
cd ../..

# Start token service
echo "🪙 Starting Token Service (port 3002)..."
cd services/token-service
npm run dev &
TOKEN_PID=$!
cd ../..

# Start trade service
echo "📈 Starting Trade Service (port 3003)..."
cd services/trade-service
npm run dev &
TRADE_PID=$!
cd ../..

# Wait a moment for services to start
sleep 3

echo "✅ Services started!"
echo ""
echo "🌐 Service URLs:"
echo "   Auth Service:    http://localhost:3001"
echo "   Token Service:   http://localhost:3002"
echo "   Trade Service:   http://localhost:3003"
echo ""
echo "📱 Mobile App:"
echo "   Run 'cd mobile && npm start' to start the mobile app"
echo ""
echo "🧪 Test Endpoints:"
echo "   Auth Health:     http://localhost:3001/health"
echo "   Token List:      http://localhost:3002/api/v1/tokens"
echo "   Trade History:   http://localhost:3003/api/v1/trade/history"
echo ""
echo "🛑 To stop all services, press Ctrl+C"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping services..."
    kill $AUTH_PID 2>/dev/null
    kill $TOKEN_PID 2>/dev/null
    kill $TRADE_PID 2>/dev/null
    echo "✅ Services stopped"
    exit 0
}

# Trap Ctrl+C and cleanup
trap cleanup SIGINT

# Keep script running
wait 