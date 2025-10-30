#!/bin/bash

# =================================================================
# MOMENTO MVP - RECREATE AWS INFRASTRUCTURE
# =================================================================
# This script recreates the AWS infrastructure after destruction
# Run this when you're ready to resume development

set -e

echo "🚀 RECREATING Momento MVP AWS Infrastructure..."
echo "=============================================="
echo ""
echo "🔄 This will recreate:"
echo "   - EKS cluster with node groups"
echo "   - PostgreSQL Aurora cluster"
echo "   - MongoDB EC2 instance"
echo "   - Redis ElastiCache cluster"
echo "   - MSK Kafka cluster"
echo "   - VPC and networking"
echo "   - Security groups and WAF"
echo ""
echo "💰 Estimated cost: ~$630/month"
echo "⏱️  Estimated time: 15-20 minutes"
echo ""

# Check if we're in the right directory
if [[ ! -f "infrastructure/main.tf" ]]; then
    echo "❌ Please run this script from the mvp directory"
    exit 1
fi

read -p "Continue with recreation? (y/N): " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Aborted. Infrastructure remains destroyed."
    exit 1
fi

cd infrastructure

echo ""
echo "🔍 Step 1: Initializing Terraform..."
export AWS_PROFILE=momento
../terraform init -reconfigure

echo ""
echo "🔍 Step 2: Planning infrastructure creation..."
export AWS_PROFILE=momento
../terraform plan -out=create.tfplan

echo ""
echo "🔍 Step 3: Creating infrastructure..."
echo "This will take 15-20 minutes..."

# Execute the creation
export AWS_PROFILE=momento
../terraform apply create.tfplan

echo ""
echo "🔍 Step 4: Getting resource endpoints..."

# Get endpoints
echo ""
echo "📋 INFRASTRUCTURE ENDPOINTS:"
echo "============================"

# PostgreSQL
POSTGRES_ENDPOINT=$(../terraform output -raw postgresql_endpoint 2>/dev/null || echo "Not available")
echo "PostgreSQL: $POSTGRES_ENDPOINT"

# MongoDB
MONGODB_ENDPOINT=$(../terraform output -raw mongodb_endpoint 2>/dev/null || echo "Not available")
echo "MongoDB: $MONGODB_ENDPOINT"

# Redis
REDIS_ENDPOINT=$(../terraform output -raw redis_endpoint 2>/dev/null || echo "Not available")
echo "Redis: $REDIS_ENDPOINT"

# Kafka
KAFKA_ENDPOINT=$(../terraform output -raw kafka_endpoint 2>/dev/null || echo "Not available")
echo "Kafka: $KAFKA_ENDPOINT"

# EKS Cluster
EKS_ENDPOINT=$(../terraform output -raw cluster_endpoint 2>/dev/null || echo "Not available")
echo "EKS: $EKS_ENDPOINT"

echo ""
echo "🔍 Step 5: Cleaning up..."
rm -f create.tfplan

echo ""
echo "✅ INFRASTRUCTURE RECREATED!"
echo "============================"
echo ""
echo "📋 Next steps:"
echo "1. 🔑 Update your API keys in setup-keys.sh"
echo "2. 🗄️  Initialize databases: ./initialize-databases.sh"
echo "3. 🚀 Deploy applications: ./deploy-to-aws.sh"
echo "4. 🧪 Test connectivity: ./test-all-services.js"
echo ""
echo "💰 Current monthly cost: ~$630"
echo "⏱️  Infrastructure is ready for use!"
