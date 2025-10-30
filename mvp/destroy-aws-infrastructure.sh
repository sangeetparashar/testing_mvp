#!/bin/bash

# =================================================================
# MOMENTO MVP - DESTROY AWS INFRASTRUCTURE
# =================================================================
# This script safely destroys all AWS infrastructure to stop billing
# WARNING: This will delete ALL data and cannot be undone!
# Make sure you have backups of any important data.

set -e

echo "🗑️  DESTROYING Momento MVP AWS Infrastructure..."
echo "================================================"
echo ""
echo "⚠️  WARNING: This will permanently delete:"
echo "   - All databases and data (PostgreSQL, MongoDB, Redis)"
echo "   - EKS cluster and all applications"
echo "   - Kafka cluster and all messages"
echo "   - VPC and networking infrastructure"
echo "   - All backups and snapshots"
echo ""
echo "💰 This will save you ~$630/month in AWS costs"
echo ""

# Check if we're in the right directory
if [[ ! -f "infrastructure/main.tf" ]]; then
    echo "❌ Please run this script from the mvp directory"
    exit 1
fi

# Double confirmation
echo "🔴 FINAL WARNING: This action cannot be undone!"
echo "   All data will be permanently lost."
echo ""
read -p "Type 'DELETE' to confirm destruction: " -r
if [[ ! $REPLY == "DELETE" ]]; then
    echo "❌ Aborted. Infrastructure remains running."
    exit 1
fi

echo ""
echo "🔍 Step 1: Backing up Terraform state..."
cd infrastructure

# Backup current state
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
cp terraform.tfstate terraform.tfstate.backup.$TIMESTAMP 2>/dev/null || echo "No existing state file found"

echo "✅ State backed up to terraform.tfstate.backup.$TIMESTAMP"

echo ""
echo "🔍 Step 2: Initializing Terraform..."
export AWS_PROFILE=momento
../terraform init -reconfigure

echo ""
echo "🔍 Step 3: Planning destruction..."
export AWS_PROFILE=momento
../terraform plan -destroy -out=destroy.tfplan

echo ""
echo "🔍 Step 4: Executing destruction..."
echo "This may take 10-15 minutes..."

# Execute the destroy
export AWS_PROFILE=momento
../terraform destroy -auto-approve

echo ""
echo "🔍 Step 5: Cleaning up local files..."
rm -f destroy.tfplan
rm -f .terraform.lock.hcl 2>/dev/null || true

echo ""
echo "✅ DESTRUCTION COMPLETE!"
echo "========================="
echo ""
echo "💰 Cost savings: ~$630/month"
echo "🗑️  All AWS resources have been deleted"
echo "💾 Terraform state backed up to: terraform.tfstate.backup.$TIMESTAMP"
echo ""
echo "📋 To recreate infrastructure later:"
echo "   1. Run: ./recreate-aws-infrastructure.sh"
echo "   2. Or manually: cd infrastructure && terraform apply"
echo ""
echo "⚠️  Note: You'll need to:"
echo "   - Re-enter your API keys in setup-keys.sh"
echo "   - Re-initialize database schemas"
echo "   - Re-deploy your applications"
