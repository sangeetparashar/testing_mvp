#!/bin/bash

echo "🚀 Starting Momento MVP Demo - All Services"
echo "============================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get the directory where this script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Function to check if a port is in use
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        return 0
    else
        return 1
    fi
}

# Function to start a service
start_service() {
    local service_name=$1
    local service_path=$2
    local port=$3
    
    echo -e "${BLUE}Starting $service_name...${NC}"
    
    if check_port $port; then
        echo -e "${YELLOW}Port $port is already in use. Skipping $service_name${NC}"
        return
    fi
    
    # Change to the service directory
    cd "$SCRIPT_DIR/$service_path" || {
        echo -e "${RED}❌ Failed to find service directory: $service_path${NC}"
        return 1
    }
    
    # Install dependencies if node_modules doesn't exist
    if [ ! -d "node_modules" ]; then
        echo -e "${YELLOW}Installing dependencies for $service_name...${NC}"
        npm install
    fi
    
    # Create logs directory if it doesn't exist
    mkdir -p "$SCRIPT_DIR/logs"
    
    # Start the service in background
    npm run dev > "$SCRIPT_DIR/logs/${service_name}.log" 2>&1 &
    local pid=$!
    echo $pid > "$SCRIPT_DIR/logs/${service_name}.pid"
    
    # Wait a moment for service to start
    sleep 3
    
    # Check if service started successfully
    if check_port $port; then
        echo -e "${GREEN}✅ $service_name started successfully on port $port${NC}"
    else
        echo -e "${RED}❌ Failed to start $service_name${NC}"
    fi
    
    # Return to the original directory
    cd "$SCRIPT_DIR"
}

echo -e "${BLUE}Installing dependencies and starting services...${NC}"

# Start all services
start_service "auth-service" "services/auth-service" 3001
start_service "token-service" "services/token-service" 3002
start_service "trade-service" "services/trade-service" 3003
start_service "kyc-service" "services/kyc-service" 3004
start_service "wallet-service" "services/wallet-service" 3005
start_service "presale-service" "services/presale-service" 3006
start_service "social-service" "services/social-service" 3007
start_service "analytics-service" "services/analytics-service" 3008

echo ""
echo -e "${GREEN}🎉 All services started!${NC}"
echo ""
echo -e "${BLUE}Service Status:${NC}"
echo "=================="

# Check all services
services=(
    "auth-service:3001"
    "token-service:3002"
    "trade-service:3003"
    "kyc-service:3004"
    "wallet-service:3005"
    "presale-service:3006"
    "social-service:3007"
    "analytics-service:3008"
)

for service in "${services[@]}"; do
    IFS=':' read -r name port <<< "$service"
    if check_port $port; then
        echo -e "${GREEN}✅ $name (port $port)${NC}"
    else
        echo -e "${RED}❌ $name (port $port)${NC}"
    fi
done

echo ""
echo -e "${BLUE}Demo Endpoints:${NC}"
echo "================"
echo "Auth Service:     http://localhost:3001/health"
echo "Token Service:    http://localhost:3002/health"
echo "Trade Service:    http://localhost:3003/health"
echo "KYC Service:      http://localhost:3004/health"
echo "Wallet Service:   http://localhost:3005/health"
echo "Presale Service:  http://localhost:3006/health"
echo "Social Service:   http://localhost:3007/health"
echo "Analytics Service: http://localhost:3008/health"
echo ""
echo -e "${BLUE}API Documentation:${NC}"
echo "====================="
echo "Auth API:         http://localhost:3001/api/v1/auth"
echo "Token API:        http://localhost:3002/api/v1/tokens"
echo "Trade API:        http://localhost:3003/api/v1/trade"
echo "KYC API:          http://localhost:3004/api/v1/kyc"
echo "Wallet API:       http://localhost:3005/api/v1/wallet"
echo "Presale API:      http://localhost:3006/api/v1/presale"
echo "Social API:       http://localhost:3007/api/v1/social"
echo "Analytics API:    http://localhost:3008/api/v1/analytics"
echo ""
echo -e "${YELLOW}To stop all services, run: ./demo-stop-all.sh${NC}"
echo -e "${YELLOW}To view logs, check the logs/ directory${NC}"
echo ""
echo -e "${GREEN}🎯 Demo is ready! You can now test the MVP.${NC}" 