#!/bin/bash

set -e

echo "🚀 Deploying Momento Mobile App to AWS..."

# Configuration
AWS_REGION=${AWS_REGION:-"us-east-1"}
APP_NAME="momento-mobile"
S3_BUCKET_NAME="momento-mobile-app-$(date +%s)"
CLOUDFRONT_DISTRIBUTION_NAME="momento-mobile-distribution"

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
    
    # Check AWS CLI
    if ! command -v aws &> /dev/null; then
        print_error "AWS CLI is not installed. Please install it first."
        exit 1
    fi
    
    # Check if AWS credentials are configured
    if ! aws sts get-caller-identity &> /dev/null; then
        print_error "AWS credentials are not configured. Please run 'aws configure' first."
        exit 1
    fi
    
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

# Create S3 bucket
create_s3_bucket() {
    echo "🪣 Creating S3 bucket..."
    
    # Create bucket
    aws s3 mb s3://$S3_BUCKET_NAME --region $AWS_REGION
    
    # Configure bucket for static website hosting
    aws s3 website s3://$S3_BUCKET_NAME --index-document index.html --error-document index.html
    
    # Create bucket policy for public read access
    cat > bucket-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::$S3_BUCKET_NAME/*"
        }
    ]
}
EOF
    
    aws s3api put-bucket-policy --bucket $S3_BUCKET_NAME --policy file://bucket-policy.json
    
    # Enable CORS
    cat > cors-policy.json << EOF
[
    {
        "AllowedHeaders": ["*"],
        "AllowedMethods": ["GET", "HEAD"],
        "AllowedOrigins": ["*"],
        "ExposeHeaders": []
    }
]
EOF
    
    aws s3api put-bucket-cors --bucket $S3_BUCKET_NAME --cors-configuration file://cors-policy.json
    
    print_status "S3 bucket created and configured"
}

# Upload app to S3
upload_to_s3() {
    echo "📤 Uploading app to S3..."
    
    # Upload all files from the web build
    aws s3 sync mobile/web-build/ s3://$S3_BUCKET_NAME/ --delete
    
    print_status "App uploaded to S3 successfully"
}

# Create CloudFront distribution
create_cloudfront_distribution() {
    echo "☁️ Creating CloudFront distribution..."
    
    # Create CloudFront distribution
    DISTRIBUTION_CONFIG=$(cat << EOF
{
    "CallerReference": "$(date +%s)",
    "Comment": "Momento Mobile App Distribution",
    "DefaultRootObject": "index.html",
    "Origins": {
        "Quantity": 1,
        "Items": [
            {
                "Id": "S3-$S3_BUCKET_NAME",
                "DomainName": "$S3_BUCKET_NAME.s3-website-$AWS_REGION.amazonaws.com",
                "CustomOriginConfig": {
                    "HTTPPort": 80,
                    "HTTPSPort": 443,
                    "OriginProtocolPolicy": "http-only"
                }
            }
        ]
    },
    "DefaultCacheBehavior": {
        "TargetOriginId": "S3-$S3_BUCKET_NAME",
        "ViewerProtocolPolicy": "redirect-to-https",
        "TrustedSigners": {
            "Enabled": false,
            "Quantity": 0
        },
        "ForwardedValues": {
            "QueryString": false,
            "Cookies": {
                "Forward": "none"
            }
        },
        "MinTTL": 0,
        "DefaultTTL": 86400,
        "MaxTTL": 31536000
    },
    "Enabled": true,
    "PriceClass": "PriceClass_100"
}
EOF
)
    
    # Create distribution
    DISTRIBUTION_ID=$(aws cloudfront create-distribution --distribution-config "$DISTRIBUTION_CONFIG" --query 'Distribution.Id' --output text)
    
    # Wait for distribution to be deployed
    print_info "Waiting for CloudFront distribution to be deployed..."
    aws cloudfront wait distribution-deployed --id $DISTRIBUTION_ID
    
    # Get distribution domain name
    DISTRIBUTION_DOMAIN=$(aws cloudfront get-distribution --id $DISTRIBUTION_ID --query 'Distribution.DomainName' --output text)
    
    print_status "CloudFront distribution created: $DISTRIBUTION_DOMAIN"
    
    # Save distribution info
    echo $DISTRIBUTION_ID > .cloudfront-distribution-id
    echo $DISTRIBUTION_DOMAIN > .cloudfront-domain
}

# Create a simple API Gateway for backend services
create_api_gateway() {
    echo "🔌 Creating API Gateway for backend services..."
    
    # Create API Gateway
    API_ID=$(aws apigateway create-rest-api \
        --name "Momento-Mobile-API" \
        --description "API Gateway for Momento Mobile App" \
        --query 'id' --output text)
    
    # Get root resource ID
    ROOT_RESOURCE_ID=$(aws apigateway get-resources \
        --rest-api-id $API_ID \
        --query 'items[?path==`/`].id' --output text)
    
    # Create health resource
    HEALTH_RESOURCE_ID=$(aws apigateway create-resource \
        --rest-api-id $API_ID \
        --parent-id $ROOT_RESOURCE_ID \
        --path-part "health" \
        --query 'id' --output text)
    
    # Create GET method for health
    aws apigateway put-method \
        --rest-api-id $API_ID \
        --resource-id $HEALTH_RESOURCE_ID \
        --http-method GET \
        --authorization-type NONE
    
    # Create integration response
    aws apigateway put-integration \
        --rest-api-id $API_ID \
        --resource-id $HEALTH_RESOURCE_ID \
        --http-method GET \
        --type MOCK \
        --request-templates '{"application/json":"{\"statusCode\": 200}"}'
    
    # Deploy API
    aws apigateway create-deployment \
        --rest-api-id $API_ID \
        --stage-name prod
    
    API_URL="https://$API_ID.execute-api.$AWS_REGION.amazonaws.com/prod"
    
    print_status "API Gateway created: $API_URL"
    
    # Save API info
    echo $API_ID > .api-gateway-id
    echo $API_URL > .api-gateway-url
}

# Create deployment summary
create_deployment_summary() {
    echo ""
    echo "🎉 Mobile App Deployment Completed Successfully!"
    echo ""
    echo "📱 Mobile App URL:"
    echo "   https://$(cat .cloudfront-domain)"
    echo ""
    echo "🔌 API Gateway URL:"
    echo "   $(cat .api-gateway-url)"
    echo ""
    echo "📊 AWS Resources Created:"
    echo "   S3 Bucket: $S3_BUCKET_NAME"
    echo "   CloudFront Distribution: $(cat .cloudfront-distribution-id)"
    echo "   API Gateway: $(cat .api-gateway-id)"
    echo ""
    echo "🔧 Useful Commands:"
    echo "   # View CloudFront distribution"
    echo "   aws cloudfront get-distribution --id $(cat .cloudfront-distribution-id)"
    echo ""
    echo "   # Update app (after making changes)"
    echo "   aws s3 sync mobile/web-build/ s3://$S3_BUCKET_NAME/ --delete"
    echo "   aws cloudfront create-invalidation --distribution-id $(cat .cloudfront-distribution-id) --paths '/*'"
    echo ""
    echo "🧪 Testing Instructions:"
    echo "   1. Open https://$(cat .cloudfront-domain) in your browser"
    echo "   2. Test the mobile app functionality"
    echo "   3. Use Expo Go to scan QR code from the web version"
    echo ""
}

# Cleanup function
cleanup() {
    echo "🧹 Cleaning up temporary files..."
    rm -f bucket-policy.json cors-policy.json
    print_status "Cleanup completed"
}

# Main deployment function
main() {
    echo "🚀 Starting Momento Mobile App AWS deployment..."
    echo ""
    
    check_prerequisites
    build_mobile_app
    create_s3_bucket
    upload_to_s3
    create_cloudfront_distribution
    create_api_gateway
    create_deployment_summary
    cleanup
}

# Run main function
main "$@" 