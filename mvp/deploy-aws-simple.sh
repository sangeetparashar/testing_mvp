#!/bin/bash

set -e

echo "🚀 Deploying Momento Mobile App to AWS S3..."

# Configuration
AWS_REGION=${AWS_REGION:-"us-east-1"}
S3_BUCKET_NAME="momento-mobile-demo-$(date +%s)"
WEBSITE_URL=""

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
    
    print_status "All prerequisites are installed"
}

# Create S3 bucket
create_s3_bucket() {
    echo "🪣 Creating S3 bucket..."
    
    # Create bucket
    aws s3 mb s3://$S3_BUCKET_NAME --region $AWS_REGION
    
    # Disable block public access for static website hosting
    aws s3api put-public-access-block --bucket $S3_BUCKET_NAME --public-access-block-configuration "BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false"
    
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
{
    "CORSRules": [
        {
            "AllowedHeaders": ["*"],
            "AllowedMethods": ["GET", "HEAD"],
            "AllowedOrigins": ["*"],
            "ExposeHeaders": []
        }
    ]
}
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

# Get website URL
get_website_url() {
    WEBSITE_URL="http://$S3_BUCKET_NAME.s3-website-$AWS_REGION.amazonaws.com"
    print_status "Website URL: $WEBSITE_URL"
}

# Create deployment summary
create_deployment_summary() {
    echo ""
    echo "🎉 Mobile App Deployment Completed Successfully!"
    echo ""
    echo "📱 Your app is now available at:"
    echo "   $WEBSITE_URL"
    echo ""
    echo "📊 AWS Resources Created:"
    echo "   S3 Bucket: $S3_BUCKET_NAME"
    echo "   Region: $AWS_REGION"
    echo ""
    echo "🧪 Testing Instructions:"
    echo "   1. Open $WEBSITE_URL in your browser"
    echo "   2. Test the mobile app functionality"
    echo "   3. Share the URL with your team"
    echo "   4. Test on different devices and browsers"
    echo ""
    echo "🔧 Useful Commands:"
    echo "   # View bucket contents"
    echo "   aws s3 ls s3://$S3_BUCKET_NAME/"
    echo ""
    echo "   # Update app (after making changes)"
    echo "   aws s3 sync mobile/web-build/ s3://$S3_BUCKET_NAME/ --delete"
    echo ""
    echo "   # Delete bucket (when done testing)"
    echo "   aws s3 rb s3://$S3_BUCKET_NAME --force"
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
    echo "🚀 Starting Momento Mobile App AWS S3 deployment..."
    echo ""
    
    check_prerequisites
    create_s3_bucket
    upload_to_s3
    get_website_url
    create_deployment_summary
    cleanup
}

# Run main function
main "$@" 