#!/bin/bash

echo "Starting Social and Analytics services..."

# Kill any existing processes on these ports
lsof -ti:3007 | xargs kill -9 2>/dev/null || true
lsof -ti:3008 | xargs kill -9 2>/dev/null || true

sleep 1

# Start Social Service
echo "Starting Social Service on port 3007..."
cd services/social-service
PORT=3007 nohup node src/index.js > ../../logs/social-service.log 2>&1 &
echo $! > ../../logs/social-service.pid
cd ../..

# Start Analytics Service  
echo "Starting Analytics Service on port 3008..."
cd services/analytics-service
PORT=3008 nohup node src/index.js > ../../logs/analytics-service.log 2>&1 &
echo $! > ../../logs/analytics-service.pid
cd ../..

sleep 2

# Check if services are running
echo ""
echo "Checking services..."
if curl -s http://localhost:3007/health > /dev/null 2>&1; then
    echo "✅ Social Service is running on port 3007"
else
    echo "❌ Social Service failed to start"
fi

if curl -s http://localhost:3008/health > /dev/null 2>&1; then
    echo "✅ Analytics Service is running on port 3008"
else
    echo "❌ Analytics Service failed to start"
fi

echo ""
echo "Done!"
