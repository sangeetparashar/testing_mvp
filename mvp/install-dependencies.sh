#!/bin/bash

echo "📦 Installing Momento MVP Dependencies"
echo "====================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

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

install_service_deps() {
    local service_name=$1
    local service_path=$2
    
    print_info "Installing dependencies for $service_name..."
    
    if [ -d "$service_path" ]; then
        cd "$service_path"
        if [ -f "package.json" ]; then
            npm install
            if [ $? -eq 0 ]; then
                print_success "$service_name dependencies installed"
            else
                print_error "Failed to install $service_name dependencies"
                return 1
            fi
        else
            print_warning "No package.json found in $service_path"
        fi
        cd - > /dev/null
    else
        print_error "Service directory $service_path not found"
        return 1
    fi
}

# Install root dependencies
print_info "Installing root dependencies..."
if [ -f "package.json" ]; then
    npm install
    print_success "Root dependencies installed"
fi

# Install service dependencies
echo ""
print_info "Installing service dependencies..."

install_service_deps "Auth Service" "services/auth-service"
install_service_deps "Token Service" "services/token-service" 
install_service_deps "Trade Service" "services/trade-service"
install_service_deps "KYC Service" "services/kyc-service"
install_service_deps "Wallet Service" "services/wallet-service"
install_service_deps "Presale Service" "services/presale-service"
install_service_deps "Social Service" "services/social-service"
install_service_deps "Analytics Service" "services/analytics-service"
install_service_deps "Outbox Processor" "services/outbox-processor-service"

# Install mobile app dependencies
echo ""
print_info "Installing mobile app dependencies..."
install_service_deps "Mobile App" "mobile"

# Install web dashboard dependencies
echo ""
print_info "Installing web dashboard dependencies..."
install_service_deps "Web Dashboard" "web-dashboard"

echo ""
print_success "All dependencies installed!"
echo ""

print_info "NEXT STEPS:"
echo "1. Set up your API keys: ./setup-keys.sh"
echo "2. Start all services: ./demo-start-all.sh"
echo "3. Test services: node test-all-services.js"
echo "4. Build mobile app: cd mobile && npx expo start"
echo ""

# Check if key tools are installed
print_info "Checking required tools..."

check_tool() {
    local tool=$1
    local install_cmd=$2
    
    if command -v $tool &> /dev/null; then
        print_success "$tool is installed"
    else
        print_warning "$tool is not installed. Install with: $install_cmd"
    fi
}

check_tool "node" "Install Node.js from https://nodejs.org"
check_tool "npm" "Comes with Node.js"
check_tool "expo" "npm install -g @expo/cli"
check_tool "solana" "sh -c \"\$(curl -sSfL https://release.solana.com/v1.17.0/install)\""

echo ""
print_success "Dependencies installation complete!"
print_warning "Remember to configure your API keys in setup-keys.sh before starting!"

