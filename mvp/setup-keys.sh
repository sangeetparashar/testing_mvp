#!/bin/bash

echo "🔑 Setting up Momento MVP environment variables..."
echo "================================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Print colored messages
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

echo "🔑 TODO: Please add your API keys to the environment variables below:"
echo ""

# Circle API (Sandbox) - USER NEEDS TO FILL IN
print_warning "Circle API Keys (Get from: https://console.circle.com/)"
export CIRCLE_API_KEY_SANDBOX="TEST_API_KEY:2fb706f7e9df75262898d8d4708b78f8:f4499d30e6ab66c056c83a9d1dba3f1c"
export CIRCLE_ENTITY_ID_SANDBOX=""  # Optional - not always required
export CIRCLE_BASE_URL="https://api-sandbox.circle.com"
export CIRCLE_ENVIRONMENT="sandbox"

# Veriff API (Sandbox) - USER NEEDS TO FILL IN  
print_warning "Veriff API Keys (Contact Veriff sales for sandbox access)"
export VERIFF_API_KEY_SANDBOX="547b53c2-91ee-4a31-b27d-645e0282be27"
export VERIFF_SECRET_KEY_SANDBOX="8de89e70-5dd4-492e-a04a-514144549489"
export VERIFF_BASE_URL="https://stationapi.veriff.com"
export VERIFF_ENVIRONMENT="sandbox"

# Solana Devnet - USER NEEDS TO FILL IN
print_warning "Solana Keys (Generate with: solana-keygen new)"
export SOLANA_WALLET_PRIVATE_KEY="VJ9ibzzGgTa08ZRMSJ6JrWqqPdX7GiLH6qjbNv50r711oGG3XAddHwu8GS35GSPro+pe7tkV9OLoc9oVnojXRg=="
export SOLANA_RPC_URL="https://api.devnet.solana.com"
export SOLANA_ENVIRONMENT="devnet"

# Security Keys - Generate defaults
export JWT_SECRET="momento_super_secret_jwt_key_min_32_chars_here_for_security_2024"
export ENCRYPTION_KEY="momento_encryption_key_32_chars_"

# Database URLs (for local development)
export DATABASE_URL="postgresql://postgres:password@localhost:5432/momento"
export MONGODB_URI="mongodb://localhost:27017/momento"  
export REDIS_URL="redis://localhost:6379"

# Kafka Configuration
export KAFKA_BROKERS="localhost:9092"
export KAFKA_SSL="false"
export KAFKA_SASL="false"

# Service URLs
export API_BASE_URL="http://localhost:3001"
export AUTH_SERVICE_URL="http://localhost:3001"
export KYC_SERVICE_URL="http://localhost:3004"
export WALLET_SERVICE_URL="http://localhost:3005"
export TRADE_SERVICE_URL="http://localhost:3003"
export SOCIAL_SERVICE_URL="http://localhost:3007"

# Development
export NODE_ENV="development"
export LOG_LEVEL="info"

echo ""
print_success "Environment variables set!"
echo ""

print_info "NEXT STEPS:"
echo "1. Edit this script and replace 'YOUR_*_HERE' with your actual API keys"
echo "2. Get Circle sandbox keys: https://console.circle.com/"
echo "3. Get Veriff sandbox keys: Contact Veriff sales"
echo "4. Generate Solana devnet wallet:"
echo "   - Install Solana CLI: sh -c \"\$(curl -sSfL https://release.solana.com/v1.17.0/install)\""
echo "   - Generate keypair: solana-keygen new"
echo "   - Get devnet SOL: solana airdrop 2 --url devnet"
echo "5. Run: source setup-keys.sh"
echo "6. Test with: ./demo-start-all.sh"
echo ""

print_warning "IMPORTANT: Replace the placeholder keys with your real API keys!"
echo ""

# Validation function
validate_keys() {
    print_info "Validating environment configuration..."
    
    local errors=0
    
    # Check Circle keys
    if [[ "$CIRCLE_API_KEY_SANDBOX" == *"YOUR_CIRCLE_KEY_HERE"* ]]; then
        print_error "Circle API key not set"
        ((errors++))
    fi
    
    # Check Veriff keys
    if [[ "$VERIFF_API_KEY_SANDBOX" == *"YOUR_VERIFF_API_KEY_HERE"* ]]; then
        print_error "Veriff API key not set"
        ((errors++))
    fi
    
    # Check Solana key
    if [[ "$SOLANA_WALLET_PRIVATE_KEY" == *"YOUR_SOLANA_PRIVATE_KEY_HERE"* ]]; then
        print_error "Solana private key not set"
        ((errors++))
    fi
    
    if [ $errors -eq 0 ]; then
        print_success "All keys are configured!"
        return 0
    else
        print_warning "$errors API keys need to be configured"
        return 1
    fi
}

# Run validation
validate_keys
