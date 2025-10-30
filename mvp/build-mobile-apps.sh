#!/bin/bash

set -e

echo "🚀 Building Momento Mobile Apps for iOS and Android..."

# Configuration
APP_NAME="Momento Mobile"
BUILD_DIR="builds"
IOS_BUILD_DIR="$BUILD_DIR/ios"
ANDROID_BUILD_DIR="$BUILD_DIR/android"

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
    
    # Check if we're in the mobile directory
    if [ ! -f "package.json" ] || [ ! -f "app.json" ]; then
        print_error "Please run this script from the mobile directory"
        exit 1
    fi
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed"
        exit 1
    fi
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed"
        exit 1
    fi
    
    # Check Expo CLI
    if ! command -v npx &> /dev/null; then
        print_error "npx is not installed"
        exit 1
    fi
    
    print_status "All prerequisites are installed"
}

# Install dependencies
install_dependencies() {
    echo "📦 Installing dependencies..."
    
    # Install dependencies with legacy peer deps to avoid conflicts
    npm install --legacy-peer-deps
    
    print_status "Dependencies installed successfully"
}

# Build for iOS
build_ios() {
    echo "🍎 Building for iOS..."
    
    # Create iOS build directory
    mkdir -p $IOS_BUILD_DIR
    
    # Build iOS app using EAS Build (if available) or Expo build
    if command -v eas &> /dev/null; then
        print_info "Using EAS Build for iOS..."
        eas build --platform ios --local --output $IOS_BUILD_DIR/momento-ios.ipa
    else
        print_info "Using Expo build for iOS..."
        npx expo build:ios --output $IOS_BUILD_DIR/momento-ios.ipa
    fi
    
    print_status "iOS build completed"
}

# Build for Android
build_android() {
    echo "🤖 Building for Android..."
    
    # Create Android build directory
    mkdir -p $ANDROID_BUILD_DIR
    
    # Build Android app using EAS Build (if available) or Expo build
    if command -v eas &> /dev/null; then
        print_info "Using EAS Build for Android..."
        eas build --platform android --local --output $ANDROID_BUILD_DIR/momento-android.apk
    else
        print_info "Using Expo build for Android..."
        npx expo build:android --output $ANDROID_BUILD_DIR/momento-android.apk
    fi
    
    print_status "Android build completed"
}

# Build for both platforms
build_both() {
    echo "📱 Building for both iOS and Android..."
    
    # Create build directories
    mkdir -p $IOS_BUILD_DIR $ANDROID_BUILD_DIR
    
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
    echo "📱 Build Outputs:"
    echo "   iOS: $IOS_BUILD_DIR/momento-ios.ipa"
    echo "   Android: $ANDROID_BUILD_DIR/momento-android.apk"
    echo ""
    echo "📊 Build Information:"
    echo "   App Name: $APP_NAME"
    echo "   Version: $(node -p "require('./package.json').version")"
    echo "   Build Date: $(date)"
    echo ""
    echo "🚀 Next Steps:"
    echo "   1. Test the builds on physical devices"
    echo "   2. Upload to App Store Connect (iOS)"
    echo "   3. Upload to Google Play Console (Android)"
    echo "   4. Submit for review"
    echo ""
    echo "📋 Testing Instructions:"
    echo "   # Install on iOS device"
    echo "   # Use Xcode to install the .ipa file"
    echo "   # Or use TestFlight for beta testing"
    echo ""
    echo "   # Install on Android device"
    echo "   # Enable 'Install from unknown sources'"
    echo "   # Install the .apk file"
    echo "   # Or use Google Play Console for beta testing"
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