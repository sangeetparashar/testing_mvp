#!/bin/bash

# =================================================================
# MOMENTO MVP - PAUSE AWS INFRASTRUCTURE
# =================================================================
# This script pauses AWS resources to save costs during development breaks
# Run this when you want to stop incurring charges

set -e

echo "🛑 Pausing Momento MVP AWS Infrastructure to Save Costs..."
echo "========================================================"

# Check if we're in the right directory
if [[ ! -f "infrastructure/main.tf" ]]; then
    echo "❌ Please run this script from the mvp directory"
    exit 1
fi

cd infrastructure

echo ""
echo "💰 Cost-saving actions:"
echo "1. ⏸️  Pausing RDS Aurora cluster (up to 7 days)"
echo "2. 🛑 Stopping MongoDB EC2 instance"
echo "3. 📉 Scaling EKS node groups to 0"
echo "4. ⏹️  Stopping ElastiCache Redis"
echo ""

read -p "Continue with pausing infrastructure? (y/N): " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Aborted. Infrastructure remains running."
    exit 1
fi

echo ""
echo "🔍 Getting resource information..."

# Get cluster identifier
CLUSTER_ID=$(terraform output -raw postgresql_endpoint | cut -d'.' -f1)
echo "PostgreSQL Cluster: $CLUSTER_ID"

# Get EC2 instance ID
MONGODB_INSTANCE_ID=$(terraform state show 'aws_instance.mongodb[0]' | grep "^[[:space:]]*id[[:space:]]*=" | cut -d'"' -f2)
echo "MongoDB Instance: $MONGODB_INSTANCE_ID"

# Get EKS cluster name
EKS_CLUSTER_NAME=$(terraform output -raw cluster_endpoint | cut -d'/' -f3 | cut -d'.' -f1)
echo "EKS Cluster: $EKS_CLUSTER_NAME"

echo ""
echo "⏸️  Step 1: Pausing RDS Aurora cluster..."
aws rds stop-db-cluster --db-cluster-identifier $CLUSTER_ID
if [ $? -eq 0 ]; then
    echo "✅ Aurora cluster pause initiated (may take a few minutes)"
else
    echo "⚠️  Aurora cluster might already be paused or stopping"
fi

echo ""
echo "🛑 Step 2: Stopping MongoDB EC2 instance..."
aws ec2 stop-instances --instance-ids $MONGODB_INSTANCE_ID
if [ $? -eq 0 ]; then
    echo "✅ MongoDB instance stopping initiated"
else
    echo "⚠️  MongoDB instance might already be stopped"
fi

echo ""
echo "📉 Step 3: Scaling EKS node groups to 0..."

# Get actual node group names
GENERAL_NODEGROUP=$(aws eks list-nodegroups --cluster-name momento-cluster --query 'nodegroups[?contains(@, `general`)]' --output text)
SPOT_NODEGROUP=$(aws eks list-nodegroups --cluster-name momento-cluster --query 'nodegroups[?contains(@, `spot`)]' --output text)

echo "Found node groups: $GENERAL_NODEGROUP, $SPOT_NODEGROUP"

# Scale general node group to 0
if [ ! -z "$GENERAL_NODEGROUP" ]; then
    aws eks update-nodegroup-config \
        --cluster-name momento-cluster \
        --nodegroup-name $GENERAL_NODEGROUP \
        --scaling-config minSize=0,maxSize=3,desiredSize=0
fi

# Scale spot node group to 0  
if [ ! -z "$SPOT_NODEGROUP" ]; then
    aws eks update-nodegroup-config \
        --cluster-name momento-cluster \
        --nodegroup-name $SPOT_NODEGROUP \
        --scaling-config minSize=0,maxSize=10,desiredSize=0
fi

echo "✅ EKS node groups scaling to 0 (will take a few minutes)"

echo ""
echo "⏹️  Step 4: Getting Redis cluster info..."
REDIS_CLUSTER_ID=$(terraform output -raw redis_endpoint | cut -d'.' -f1)
echo "Redis Cluster: $REDIS_CLUSTER_ID"

# Note: ElastiCache can't be "paused" like RDS, but we can note it for manual deletion if needed
echo "ℹ️  Redis ElastiCache will continue running (small cost ~$0.02/hour)"
echo "   To fully stop it, you'd need to delete and recreate later"

echo ""
echo "🎯 Checking status..."
echo ""

echo "🔍 RDS Aurora Status:"
aws rds describe-db-clusters --db-cluster-identifier $CLUSTER_ID --query 'DBClusters[0].Status' --output text 2>/dev/null || echo "Checking..."

echo ""
echo "🔍 MongoDB EC2 Status:"
aws ec2 describe-instances --instance-ids $MONGODB_INSTANCE_ID --query 'Reservations[0].Instances[0].State.Name' --output text 2>/dev/null || echo "Checking..."

echo ""
echo "🔍 EKS Node Group Status:"
aws eks describe-nodegroup --cluster-name momento-cluster --nodegroup-name general --query 'nodegroup.scalingConfig' --output table 2>/dev/null || echo "Checking..."

echo ""
echo "💰 COST SAVINGS SUMMARY:"
echo "========================"
echo "✅ RDS Aurora: ~$0.10-0.20/hour saved (paused)"
echo "✅ MongoDB EC2: ~$0.05/hour saved (stopped)"  
echo "✅ EKS Nodes: ~$0.20-0.40/hour saved (scaled to 0)"
echo "🔄 Still running (low cost):"
echo "   - EKS Control Plane: ~$0.10/hour"
echo "   - ElastiCache Redis: ~$0.02/hour"
echo "   - MSK Kafka: ~$0.25/hour"
echo "   - NAT Gateways: ~$0.14/hour"
echo ""
echo "💡 Total savings: ~$0.35-0.65/hour (~$8-15/day)"
echo ""
echo "⏰ RDS Aurora will auto-resume after 7 days if not manually resumed"
echo ""
echo "🔄 To resume: run ./resume-aws-infrastructure.sh"
echo ""
echo "✅ Infrastructure pausing completed!"
