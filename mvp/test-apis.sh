#!/bin/bash

# Test All APIs - Momento MVP
# This script tests Circle, Veriff, and Solana API connections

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

echo "🧪 Momento MVP - API Testing Suite"
echo "=================================="
echo ""

# Check if we're in the right directory
if [ ! -f "setup-keys.sh" ]; then
    print_error "Please run this script from the mvp directory"
    exit 1
fi

# Load environment variables
print_info "Loading environment variables..."
source setup-keys.sh

# Install dependencies if needed
print_info "Checking dependencies..."
if [ ! -d "node_modules" ]; then
    print_info "Installing dependencies..."
    npm install
fi

# Run the API tests
print_info "Running API tests..."
node test-all-apis.js

echo ""
print_info "Test completed! Check the results above."
echo ""
print_info "If all tests pass, you can:"
echo "  1. Start all services: ./demo-start-all.sh"
echo "  2. Test individual endpoints with curl"
echo "  3. Build mobile apps: npx expo run:ios/android"
echo ""
