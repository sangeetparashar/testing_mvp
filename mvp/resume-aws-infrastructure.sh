#!/bin/bash

# =================================================================
# MOMENTO MVP - RESUME AWS INFRASTRUCTURE
# =================================================================
# This script resumes paused AWS resources to continue development
# Run this when you're ready to start working again

set -e

echo "🚀 Resuming Momento MVP AWS Infrastructure..."
echo "============================================="

# Check if we're in the right directory
if [[ ! -f "infrastructure/main.tf" ]]; then
    echo "❌ Please run this script from the mvp directory"
    exit 1
fi

cd infrastructure

echo ""
echo "🔄 Resuming actions:"
echo "1. ▶️  Starting RDS Aurora cluster"
echo "2. 🟢 Starting MongoDB EC2 instance"
echo "3. 📈 Scaling EKS node groups back up"
echo "4. 🧪 Testing connectivity"
echo ""

read -p "Continue with resuming infrastructure? (y/N): " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Aborted. Infrastructure remains paused."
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

echo ""
echo "▶️  Step 1: Starting RDS Aurora cluster..."
aws rds start-db-cluster --db-cluster-identifier $CLUSTER_ID
if [ $? -eq 0 ]; then
    echo "✅ Aurora cluster starting (may take 2-3 minutes)"
else
    echo "⚠️  Aurora cluster might already be running"
fi

echo ""
echo "🟢 Step 2: Starting MongoDB EC2 instance..."
aws ec2 start-instances --instance-ids $MONGODB_INSTANCE_ID
if [ $? -eq 0 ]; then
    echo "✅ MongoDB instance starting (may take 1-2 minutes)"
else
    echo "⚠️  MongoDB instance might already be running"
fi

echo ""
echo "📈 Step 3: Scaling EKS node groups back up..."

# Get actual node group names
GENERAL_NODEGROUP=$(aws eks list-nodegroups --cluster-name momento-cluster --query 'nodegroups[?contains(@, `general`)]' --output text)
SPOT_NODEGROUP=$(aws eks list-nodegroups --cluster-name momento-cluster --query 'nodegroups[?contains(@, `spot`)]' --output text)

echo "Found node groups: $GENERAL_NODEGROUP, $SPOT_NODEGROUP"

# Scale general node group back up
if [ ! -z "$GENERAL_NODEGROUP" ]; then
    aws eks update-nodegroup-config \
        --cluster-name momento-cluster \
        --nodegroup-name $GENERAL_NODEGROUP \
        --scaling-config minSize=1,maxSize=3,desiredSize=2
fi

# Scale spot node group back up
if [ ! -z "$SPOT_NODEGROUP" ]; then
    aws eks update-nodegroup-config \
        --cluster-name momento-cluster \
        --nodegroup-name $SPOT_NODEGROUP \
        --scaling-config minSize=0,maxSize=10,desiredSize=2
fi

echo "✅ EKS node groups scaling up (will take 3-5 minutes)"

echo ""
echo "⏳ Waiting for resources to become available..."
echo "   This may take 5-10 minutes total..."

# Function to check RDS status
check_rds_status() {
    local status=$(aws rds describe-db-clusters --db-cluster-identifier $CLUSTER_ID --query 'DBClusters[0].Status' --output text 2>/dev/null)
    echo "RDS Status: $status"
    if [[ "$status" == "available" ]]; then
        return 0
    else
        return 1
    fi
}

# Function to check EC2 status
check_ec2_status() {
    local status=$(aws ec2 describe-instances --instance-ids $MONGODB_INSTANCE_ID --query 'Reservations[0].Instances[0].State.Name' --output text 2>/dev/null)
    echo "MongoDB Status: $status"
    if [[ "$status" == "running" ]]; then
        return 0
    else
        return 1
    fi
}

# Function to check EKS nodes
check_eks_nodes() {
    local ready_nodes=$(aws eks describe-nodegroup --cluster-name momento-cluster --nodegroup-name general --query 'nodegroup.scalingConfig.desiredSize' --output text 2>/dev/null)
    echo "EKS Desired Nodes: $ready_nodes"
    if [[ "$ready_nodes" -gt 0 ]]; then
        return 0
    else
        return 1
    fi
}

echo ""
echo "🔍 Checking resource status every 30 seconds..."

for i in {1..20}; do
    echo ""
    echo "Check #$i ($(date '+%H:%M:%S')):"
    
    # Check RDS
    if check_rds_status; then
        RDS_READY=true
    else
        RDS_READY=false
    fi
    
    # Check EC2
    if check_ec2_status; then
        EC2_READY=true
    else
        EC2_READY=false
    fi
    
    # Check EKS
    if check_eks_nodes; then
        EKS_READY=true
    else
        EKS_READY=false
    fi
    
    if [[ "$RDS_READY" == true && "$EC2_READY" == true && "$EKS_READY" == true ]]; then
        echo ""
        echo "🎉 All resources are ready!"
        break
    fi
    
    if [[ $i -lt 20 ]]; then
        echo "⏳ Still starting... waiting 30 seconds"
        sleep 30
    fi
done

echo ""
echo "🧪 Step 4: Testing connectivity..."

# Test RDS connection
echo "Testing PostgreSQL connection..."
cd ..
if source setup-aws-env.sh && timeout 10 pg_isready -h $POSTGRES_HOST -p 5432 -U $POSTGRES_USER 2>/dev/null; then
    echo "✅ PostgreSQL is reachable"
else
    echo "⚠️  PostgreSQL connectivity check failed (might need a few more minutes)"
fi

# Test MongoDB connection  
echo "Testing MongoDB connection..."
if timeout 10 nc -z 10.0.1.174 27017 2>/dev/null; then
    echo "✅ MongoDB is reachable"
else
    echo "⚠️  MongoDB connectivity check failed (might need a few more minutes)"
fi

echo ""
echo "🎯 Infrastructure Status Summary:"
echo "=================================="

cd infrastructure

echo "📊 RDS Aurora:"
aws rds describe-db-clusters --db-cluster-identifier $CLUSTER_ID --query 'DBClusters[0].{Status:Status,Engine:Engine,Endpoint:Endpoint}' --output table 2>/dev/null || echo "Checking..."

echo ""
echo "📊 MongoDB EC2:"
aws ec2 describe-instances --instance-ids $MONGODB_INSTANCE_ID --query 'Reservations[0].Instances[0].{State:State.Name,Type:InstanceType,PrivateIP:PrivateIpAddress}' --output table 2>/dev/null || echo "Checking..."

echo ""
echo "📊 EKS Node Groups:"
aws eks describe-nodegroup --cluster-name momento-cluster --nodegroup-name general --query 'nodegroup.{Status:status,Desired:scalingConfig.desiredSize,Min:scalingConfig.minSize,Max:scalingConfig.maxSize}' --output table 2>/dev/null || echo "Checking..."

echo ""
echo "✅ INFRASTRUCTURE RESUME COMPLETED!"
echo "==================================="
echo ""
echo "💰 Billing resumed for:"
echo "   - RDS Aurora: ~$0.10-0.20/hour"
echo "   - MongoDB EC2: ~$0.05/hour"
echo "   - EKS Nodes: ~$0.20-0.40/hour"
echo ""
echo "📋 Next steps:"
echo "1. Wait 2-3 more minutes for full startup"
echo "2. Test database connections: cd cloudshell-db-init && npm test"
echo "3. Start your services: ./demo-start-all.sh"
echo "4. Deploy mobile apps for testing"
echo ""
echo "🛑 To pause again: ./pause-aws-infrastructure.sh"
echo ""
echo "🚀 Ready to continue development!"
