#!/bin/bash

set -e

echo "🚀 Building Momento Mobile Apps with Expo..."

# Configuration
APP_NAME="Momento Mobile"
BUILD_DIR="builds"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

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
    
    if [ ! -f "package.json" ] || [ ! -f "app.json" ]; then
        print_error "Please run this script from the mobile directory"
        exit 1
    fi
    
    if ! command -v npx &> /dev/null; then
        print_error "npx is not installed"
        exit 1
    fi
    
    print_status "All prerequisites are installed"
}

# Install dependencies
install_dependencies() {
    echo "📦 Installing dependencies..."
    npm install --legacy-peer-deps
    print_status "Dependencies installed successfully"
}

# Build for iOS
build_ios() {
    echo "🍎 Building for iOS..."
    
    # Create build directory
    mkdir -p $BUILD_DIR
    
    # Build iOS app
    npx expo run:ios --configuration Release --device
    
    print_status "iOS build completed"
}

# Build for Android
build_android() {
    echo "🤖 Building for Android..."
    
    # Create build directory
    mkdir -p $BUILD_DIR
    
    # Build Android app
    npx expo run:android --variant release
    
    print_status "Android build completed"
}

# Build for both platforms
build_both() {
    echo "📱 Building for both iOS and Android..."
    
    # Build iOS
    build_ios
    
    # Build Android
    build_android
    
    print_status "Both platform builds completed"
}

# Create build summary
create_build_summary() {
    echo ""
    echo "🎉 Mobile App Builds Completed!"
    echo ""
    echo "📱 Build Information:"
    echo "   App Name: $APP_NAME"
    echo "   Version: $(node -p "require('./package.json').version")"
    echo "   Build Date: $(date)"
    echo ""
    echo "🚀 Next Steps:"
    echo "   1. Test the builds on physical devices"
    echo "   2. Use 'npx expo run:ios' to run on iOS simulator"
    echo "   3. Use 'npx expo run:android' to run on Android emulator"
    echo "   4. For app store deployment, use EAS Build:"
    echo "      - Install EAS CLI: npm install -g @expo/eas-cli"
    echo "      - Configure: eas build:configure"
    echo "      - Build: eas build --platform all"
    echo ""
}

# Main build function
main() {
    echo "🚀 Starting Momento Mobile App builds..."
    echo ""
    
    check_prerequisites
    install_dependencies
    build_both
    create_build_summary
}

# Run main function
main "$@" 