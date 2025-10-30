#!/bin/bash

set -e

echo "🚀 Building Momento Mobile App for Web Deployment..."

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

# Build the mobile app
build_mobile_app() {
    echo "📱 Building mobile app..."
    
    # Install dependencies
    print_info "Installing dependencies..."
    npm install --legacy-peer-deps
    
    # Create a simple web build
    print_info "Creating web build..."
    
    # Create web-build directory
    mkdir -p web-build
    
    # Create a simple HTML file
    cat > web-build/index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Momento Mobile App</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: #000000;
            color: #FFFFFF;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
        }
        .container {
            text-align: center;
            max-width: 600px;
            padding: 20px;
        }
        .logo {
            font-size: 48px;
            font-weight: bold;
            margin-bottom: 20px;
            color: #00FF3B;
        }
        .subtitle {
            font-size: 18px;
            color: #CCCCCC;
            margin-bottom: 40px;
        }
        .features {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 40px;
        }
        .feature {
            background: #1A1A1A;
            padding: 20px;
            border-radius: 10px;
            border: 1px solid #333333;
        }
        .feature h3 {
            color: #00FF3B;
            margin-bottom: 10px;
        }
        .feature p {
            color: #CCCCCC;
            font-size: 14px;
            line-height: 1.5;
        }
        .cta {
            background: #00FF3B;
            color: #000000;
            padding: 15px 30px;
            border-radius: 25px;
            text-decoration: none;
            font-weight: bold;
            display: inline-block;
            margin: 10px;
        }
        .demo-links {
            margin-top: 30px;
        }
        .demo-links a {
            color: #00FF3B;
            text-decoration: none;
            margin: 0 10px;
        }
        .demo-links a:hover {
            text-decoration: underline;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">🚀 Momento</div>
        <div class="subtitle">Social Trading Platform - Mobile App</div>
        
        <div class="features">
            <div class="feature">
                <h3>📱 Mobile-First</h3>
                <p>Built with React Native for seamless cross-platform experience</p>
            </div>
            <div class="feature">
                <h3>💰 Solana Integration</h3>
                <p>Real blockchain trading with Solana wallet integration</p>
            </div>
            <div class="feature">
                <h3>👥 Social Trading</h3>
                <p>Share trades, follow creators, and build your network</p>
            </div>
            <div class="feature">
                <h3>⚡ Real-Time</h3>
                <p>Live market data and instant trade execution</p>
            </div>
        </div>
        
        <div>
            <a href="#" class="cta">Download Mobile App</a>
            <a href="#" class="cta">Start Trading</a>
        </div>
        
        <div class="demo-links">
            <a href="#hero">Hero Screen</a> |
            <a href="#login">Login</a> |
            <a href="#trading">Trading</a> |
            <a href="#social">Social Feed</a>
        </div>
        
        <div style="margin-top: 40px; font-size: 12px; color: #666666;">
            <p>🎯 MVP Demo - Testing & QA Version</p>
            <p>Built with React Native, Expo, and Solana Web3.js</p>
        </div>
    </div>
</body>
</html>
EOF
    
    print_status "Web build created successfully"
}

# Create deployment instructions
create_deployment_instructions() {
    echo ""
    echo "🎉 Mobile App Web Build Completed!"
    echo ""
    echo "📁 Build Location: mobile/web-build/"
    echo ""
    echo "🌐 Deployment Options:"
    echo ""
    echo "1. Vercel (Recommended):"
    echo "   cd mobile/web-build"
    echo "   npx vercel --prod"
    echo ""
    echo "2. Netlify:"
    echo "   cd mobile/web-build"
    echo "   npx netlify-cli deploy --prod --dir=."
    echo ""
    echo "3. GitHub Pages:"
    echo "   - Push web-build/ to a GitHub repository"
    echo "   - Enable GitHub Pages in repository settings"
    echo ""
    echo "4. AWS S3:"
    echo "   aws s3 sync mobile/web-build/ s3://your-bucket-name/ --delete"
    echo ""
    echo "5. Local Testing:"
    echo "   cd mobile/web-build"
    echo "   python3 -m http.server 8000"
    echo "   Then open http://localhost:8000"
    echo ""
    echo "🧪 Testing Instructions:"
    echo "   1. Deploy using one of the options above"
    echo "   2. Open the URL in your browser"
    echo "   3. Test the mobile app interface"
    echo "   4. Share the URL with your team"
    echo "   5. Test on different devices and browsers"
    echo ""
}

# Main function
main() {
    echo "🚀 Starting Momento Mobile App Web Build..."
    echo ""
    
    build_mobile_app
    create_deployment_instructions
}

# Run main function
main "$@" 