#!/bin/bash

echo "🚀 Deploying Momento Backend to Cloud (Railway/Render)"
echo "======================================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() { echo -e "${GREEN}✅ $1${NC}"; }
print_warning() { echo -e "${YELLOW}⚠️  $1${NC}"; }
print_error() { echo -e "${RED}❌ $1${NC}"; }
print_info() { echo -e "${BLUE}ℹ️  $1${NC}"; }

# Check if Railway CLI is installed
check_railway() {
    if command -v railway &> /dev/null; then
        print_status "Railway CLI found"
        return 0
    else
        print_warning "Railway CLI not found. Installing..."
        npm install -g @railway/cli
        return $?
    fi
}

# Deploy services to Railway
deploy_to_railway() {
    local service_name=$1
    local service_path=$2
    local port=$3
    
    print_info "Deploying $service_name..."
    
    cd "services/$service_path" || {
        print_error "Failed to find service directory: $service_path"
        return 1
    }
    
    # Initialize Railway project if not exists
    if [ ! -f "railway.json" ]; then
        railway login
        railway init
    fi
    
    # Set environment variables
    railway variables set PORT=$port
    railway variables set NODE_ENV=production
    
    # Deploy
    railway up --detach
    
    if [ $? -eq 0 ]; then
        print_status "$service_name deployed successfully"
        # Get the URL
        railway_url=$(railway status --json | jq -r '.deployments[0].url')
        echo "🌐 $service_name URL: $railway_url"
        echo "$service_name=$railway_url" >> ../../cloud-endpoints.env
    else
        print_error "$service_name deployment failed"
    fi
    
    cd ../..
}

# Create cloud endpoints file
echo "# Momento Cloud Endpoints" > cloud-endpoints.env
echo "# Generated: $(date)" >> cloud-endpoints.env

# Check Railway CLI
if ! check_railway; then
    print_error "Failed to install Railway CLI"
    exit 1
fi

print_info "Starting deployment of all 8 services..."

# Deploy each service
deploy_to_railway "auth-service" "auth-service" 3001
deploy_to_railway "token-service" "token-service" 3002
deploy_to_railway "trade-service" "trade-service" 3003
deploy_to_railway "kyc-service" "kyc-service" 3004
deploy_to_railway "wallet-service" "wallet-service" 3005
deploy_to_railway "presale-service" "presale-service" 3006
deploy_to_railway "social-service" "social-service" 3007
deploy_to_railway "analytics-service" "analytics-service" 3008

print_status "All services deployed!"
print_info "Cloud endpoints saved to: cloud-endpoints.env"
print_info "You can now update your mobile app to use these URLs"

echo ""
echo "🎯 Next Steps:"
echo "1. Update mobile/.env with the new cloud endpoints"
echo "2. Test the cloud APIs: node test-cloud-apis.js"
echo "3. Start mobile app: cd mobile && npm start"
echo ""
