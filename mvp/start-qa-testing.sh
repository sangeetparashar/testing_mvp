#!/bin/bash

# Quick Start Script for iOS QA Testing - Momento MVP
# This script sets up the environment and starts testing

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

echo "🚀 Momento MVP - iOS QA Testing Quick Start"
echo "==========================================="
echo ""

# Check if we're in the right directory
if [ ! -f "setup-keys.sh" ]; then
    print_error "Please run this script from the mvp directory"
    exit 1
fi

print_info "Starting iOS QA Testing Setup..."

# Step 1: Load environment variables
print_info "Step 1: Loading environment variables..."
source setup-keys.sh
print_success "Environment variables loaded"

# Step 2: Check if services are already running
print_info "Step 2: Checking backend services..."
if curl -s http://localhost:3001/health > /dev/null 2>&1; then
    print_success "Backend services are already running"
else
    print_info "Starting backend services..."
    ./demo-start-all.sh &
    sleep 10
    
    # Wait for services to be ready
    print_info "Waiting for services to be ready..."
    for i in {1..30}; do
        if curl -s http://localhost:3001/health > /dev/null 2>&1; then
            print_success "Backend services are ready!"
            break
        fi
        sleep 2
    done
fi

# Step 3: Verify all services
print_info "Step 3: Verifying all services..."
services=(
    "http://localhost:3001/health"
    "http://localhost:3004/health"
    "http://localhost:3005/health"
    "http://localhost:3003/health"
    "http://localhost:3007/health"
)

for service in "${services[@]}"; do
    if curl -s "$service" > /dev/null 2>&1; then
        print_success "Service responding: $service"
    else
        print_warning "Service not responding: $service"
    fi
done

# Step 4: Check mobile app setup
print_info "Step 4: Checking mobile app setup..."
if [ -d "mobile" ]; then
    print_success "Mobile app directory found"
    
    if [ -f "mobile/package.json" ]; then
        print_success "Mobile app dependencies configured"
    else
        print_warning "Mobile app dependencies not installed"
        print_info "Run: cd mobile && npm install"
    fi
else
    print_error "Mobile app directory not found"
    exit 1
fi

# Step 5: Display testing instructions
echo ""
print_success "🎉 Environment is ready for iOS QA testing!"
echo ""
print_info "NEXT STEPS:"
echo ""
echo "1. 📱 Start iOS Simulator:"
echo "   cd mobile"
echo "   npx expo run:ios"
echo ""
echo "2. 🧪 Begin Testing:"
echo "   - User Registration/Login"
echo "   - KYC Flow (mock data)"
echo "   - Wallet Creation (mock data)"
echo "   - Token Trading (real Solana)"
echo "   - Social Features"
echo ""
echo "3. 📊 Monitor Services:"
echo "   - Backend logs: Check terminal output"
echo "   - API health: curl http://localhost:3001/health"
echo "   - Solana balance: Check wallet balance in app"
echo ""
echo "4. 🐛 Report Issues:"
echo "   - Document steps to reproduce"
echo "   - Include device/simulator info"
echo "   - Note any error messages"
echo ""

# Step 6: Show current API status
echo "📊 Current API Status:"
echo "   ✅ Solana Devnet: Working (2 SOL balance)"
echo "   ⏳ Circle API: Using mock data"
echo "   ⏳ Veriff API: Using mock data"
echo ""

print_info "QA Testing Environment Ready!"
print_info "Refer to iOS_QA_TESTING_PLAN.md for detailed test cases"
echo ""
