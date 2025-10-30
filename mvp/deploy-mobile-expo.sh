#!/bin/bash

set -e

echo "🚀 Deploying Momento Mobile App to Expo Hosting..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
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

# Check prerequisites
check_prerequisites() {
    echo "🔍 Checking prerequisites..."
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install it first."
        exit 1
    fi
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed. Please install it first."
        exit 1
    fi
    
    # Check Expo CLI
    if ! command -v npx &> /dev/null; then
        print_error "npx is not available. Please install Node.js first."
        exit 1
    fi
    
    print_status "All prerequisites are installed"
}

# Build and deploy the mobile app
deploy_mobile_app() {
    echo "📱 Building and deploying mobile app..."
    
    cd mobile
    
    # Install dependencies
    print_info "Installing dependencies..."
    npm install --legacy-peer-deps
    
    # Build for web
    print_info "Building for web..."
    npx expo export --platform web
    
    # Deploy to Expo hosting
    print_info "Deploying to Expo hosting..."
    npx expo publish --platform web
    
    cd ..
    
    print_status "Mobile app deployed successfully"
}

# Create deployment summary
create_deployment_summary() {
    echo ""
    echo "🎉 Mobile App Deployment Completed Successfully!"
    echo ""
    echo "📱 Your app is now available at:"
    echo "   https://expo.dev/@your-username/momento-mobile"
    echo ""
    echo "🔗 Direct web URL:"
    echo "   https://expo.dev/@your-username/momento-mobile/web"
    echo ""
    echo "📱 QR Code for mobile testing:"
    echo "   Scan the QR code from the Expo dashboard"
    echo ""
    echo "🧪 Testing Instructions:"
    echo "   1. Open the web URL in your browser"
    echo "   2. Test the mobile app functionality"
    echo "   3. Use Expo Go to scan QR code from the web version"
    echo "   4. Share the URL with others for testing"
    echo ""
    echo "🔧 Useful Commands:"
    echo "   # View deployment status"
    echo "   npx expo whoami"
    echo ""
    echo "   # Update app (after making changes)"
    echo "   cd mobile && npx expo publish --platform web"
    echo ""
}

# Main deployment function
main() {
    echo "🚀 Starting Momento Mobile App Expo deployment..."
    echo ""
    
    check_prerequisites
    deploy_mobile_app
    create_deployment_summary
}

# Run main function
main "$@" 