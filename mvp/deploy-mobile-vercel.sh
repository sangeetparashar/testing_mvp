#!/bin/bash

set -e

echo "🚀 Deploying Momento Mobile App to Vercel..."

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
    
    # Check Vercel CLI
    if ! command -v vercel &> /dev/null; then
        print_warning "Vercel CLI not found. Installing..."
        npm install -g vercel
    fi
    
    print_status "All prerequisites are installed"
}

# Build the mobile app
build_mobile_app() {
    echo "📱 Building mobile app..."
    
    cd mobile
    
    # Install dependencies
    print_info "Installing dependencies..."
    npm install --legacy-peer-deps
    
    # Build for web
    print_info "Building for web..."
    npx expo export --platform web
    
    cd ..
    
    print_status "Mobile app built successfully"
}

# Deploy to Vercel
deploy_to_vercel() {
    echo "☁️ Deploying to Vercel..."
    
    cd mobile/web-build
    
    # Create vercel.json configuration
    cat > vercel.json << EOF
{
  "version": 2,
  "builds": [
    {
      "src": "**/*",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=0, must-revalidate"
        }
      ]
    }
  ]
}
EOF
    
    # Deploy to Vercel
    print_info "Deploying to Vercel..."
    vercel --prod --yes
    
    cd ../..
    
    print_status "Mobile app deployed to Vercel successfully"
}

# Create deployment summary
create_deployment_summary() {
    echo ""
    echo "🎉 Mobile App Deployment Completed Successfully!"
    echo ""
    echo "📱 Your app is now available at:"
    echo "   https://momento-mobile.vercel.app"
    echo ""
    echo "🔗 Alternative URLs:"
    echo "   https://momento-mobile-git-main.vercel.app"
    echo "   https://momento-mobile-$(git rev-parse --short HEAD).vercel.app"
    echo ""
    echo "🧪 Testing Instructions:"
    echo "   1. Open the Vercel URL in your browser"
    echo "   2. Test the mobile app functionality"
    echo "   3. Share the URL with others for testing"
    echo "   4. Test on different devices and browsers"
    echo ""
    echo "🔧 Useful Commands:"
    echo "   # View deployment status"
    echo "   vercel ls"
    echo ""
    echo "   # Update app (after making changes)"
    echo "   cd mobile && npx expo export --platform web"
    echo "   cd web-build && vercel --prod"
    echo ""
    echo "📊 Vercel Dashboard:"
    echo "   https://vercel.com/dashboard"
    echo ""
}

# Main deployment function
main() {
    echo "🚀 Starting Momento Mobile App Vercel deployment..."
    echo ""
    
    check_prerequisites
    build_mobile_app
    deploy_to_vercel
    create_deployment_summary
}

# Run main function
main "$@" 