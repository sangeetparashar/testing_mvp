#!/bin/bash

# Restart Failing Services - Momento MVP
# This script restarts services that had TypeScript compilation errors

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

echo "🔄 Restarting Failing Services..."
echo ""

# Kill any existing processes for failing services
print_info "Stopping existing processes..."
pkill -f "kyc-service" || true
pkill -f "presale-service" || true
pkill -f "social-service" || true
pkill -f "analytics-service" || true

sleep 2

# Start KYC service
print_info "Starting KYC service..."
cd services/kyc-service
npm run dev > ../../logs/kyc-service.log 2>&1 &
KYC_PID=$!
echo $KYC_PID > ../../logs/kyc-service.pid
cd ../..

sleep 3

# Start Presale service
print_info "Starting Presale service..."
cd services/presale-service
npm run dev > ../../logs/presale-service.log 2>&1 &
PRESALE_PID=$!
echo $PRESALE_PID > ../../logs/presale-service.pid
cd ../..

sleep 3

# Start Social service
print_info "Starting Social service..."
cd services/social-service
npm run dev > ../../logs/social-service.log 2>&1 &
SOCIAL_PID=$!
echo $SOCIAL_PID > ../../logs/social-service.pid
cd ../..

sleep 3

# Start Analytics service
print_info "Starting Analytics service..."
cd services/analytics-service
npm run dev > ../../logs/analytics-service.log 2>&1 &
ANALYTICS_PID=$!
echo $ANALYTICS_PID > ../../logs/analytics-service.pid
cd ../..

sleep 5

# Check all services
echo ""
print_info "Checking service status..."

services=(
    "3001:auth-service"
    "3002:token-service"
    "3003:trade-service"
    "3004:kyc-service"
    "3005:wallet-service"
    "3006:presale-service"
    "3007:social-service"
    "3008:analytics-service"
)

for service in "${services[@]}"; do
    IFS=':' read -r port name <<< "$service"
    if curl -s http://localhost:$port/health > /dev/null 2>&1; then
        print_success "$name (port $port)"
    else
        print_error "$name (port $port)"
    fi
done

echo ""
print_info "Service restart complete!"
print_info "Check logs/ directory for detailed logs if any services failed."
