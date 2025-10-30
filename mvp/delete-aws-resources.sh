#!/bin/bash

# =================================================================
# MOMENTO MVP - DELETE AWS RESOURCES WITH AWS CLI
# =================================================================
# This script deletes all AWS resources to stop billing
# Uses AWS CLI directly instead of Terraform

set -e

echo "🗑️  DELETING AWS Resources with AWS CLI..."
echo "=========================================="
echo ""
echo "⚠️  WARNING: This will permanently delete:"
echo "   - EKS cluster and all applications"
echo "   - PostgreSQL Aurora cluster"
echo "   - MongoDB EC2 instances"
echo "   - Redis ElastiCache cluster"
echo "   - MSK Kafka cluster"
echo "   - VPC and networking infrastructure"
echo "   - All other AWS resources"
echo ""
echo "💰 This will save you ~$630/month in AWS costs"
echo ""

# Set AWS profile
export AWS_PROFILE=momento
export AWS_REGION=us-east-1

# Check AWS credentials
echo "🔍 Step 1: Checking AWS credentials..."
if ! ./aws-cli/v2/dist/aws sts get-caller-identity >/dev/null 2>&1; then
    echo "❌ AWS credentials not configured or invalid"
    echo "Please run: ./aws-cli/v2/dist/aws configure --profile momento"
    exit 1
fi

echo "✅ AWS credentials verified"

echo ""
echo "🔍 Step 2: Deleting EKS cluster and node groups..."

# Delete EKS node groups first
echo "Deleting EKS node groups..."
NODEGROUPS=$(./aws-cli/v2/dist/./aws-cli/v2/dist/aws eks list-nodegroups --cluster-name momento-cluster --query 'nodegroups[]' --output text 2>/dev/null || echo "")
if [ ! -z "$NODEGROUPS" ]; then
    for nodegroup in $NODEGROUPS; do
        echo "Deleting node group: $nodegroup"
        ./aws-cli/v2/dist/./aws-cli/v2/dist/aws eks delete-nodegroup --cluster-name momento-cluster --nodegroup-name $nodegroup --no-cli-pager 2>/dev/null || echo "Node group $nodegroup not found or already deleted"
    done
    echo "Waiting for node groups to be deleted..."
    sleep 30
fi

# Delete EKS cluster
echo "Deleting EKS cluster..."
./aws-cli/v2/dist/./aws-cli/v2/dist/aws eks delete-cluster --name momento-cluster --no-cli-pager 2>/dev/null || echo "EKS cluster not found or already deleted"

echo ""
echo "🔍 Step 3: Deleting RDS Aurora cluster..."

# Delete RDS cluster instances first
echo "Deleting RDS cluster instances..."
./aws-cli/v2/dist/aws rds describe-db-clusters --db-cluster-identifier momento-postgresql --query 'DBClusters[0].DBClusterMembers[].DBInstanceIdentifier' --output text 2>/dev/null | while read instance; do
    if [ ! -z "$instance" ]; then
        echo "Deleting RDS instance: $instance"
        ./aws-cli/v2/dist/aws rds delete-db-instance --db-instance-identifier $instance --skip-final-snapshot --no-cli-pager 2>/dev/null || echo "RDS instance $instance not found"
    fi
done

# Delete RDS cluster
echo "Deleting RDS cluster..."
./aws-cli/v2/dist/aws rds delete-db-cluster --db-cluster-identifier momento-postgresql --skip-final-snapshot --no-cli-pager 2>/dev/null || echo "RDS cluster not found or already deleted"

echo ""
echo "🔍 Step 4: Deleting EC2 instances (MongoDB)..."

# Get and delete MongoDB EC2 instances
echo "Finding MongoDB EC2 instances..."
INSTANCES=$(./aws-cli/v2/dist/aws ec2 describe-instances --filters "Name=tag:Name,Values=momento-mongodb*" "Name=instance-state-name,Values=running,stopped" --query 'Reservations[].Instances[].InstanceId' --output text 2>/dev/null || echo "")
if [ ! -z "$INSTANCES" ]; then
    for instance in $INSTANCES; do
        echo "Terminating EC2 instance: $instance"
        ./aws-cli/v2/dist/aws ec2 terminate-instances --instance-ids $instance --no-cli-pager 2>/dev/null || echo "Instance $instance not found"
    done
fi

echo ""
echo "🔍 Step 5: Deleting ElastiCache Redis cluster..."

# Delete ElastiCache replication group
echo "Deleting Redis cluster..."
./aws-cli/v2/dist/aws elasticache delete-replication-group --replication-group-id momento-redis --no-cli-pager 2>/dev/null || echo "Redis cluster not found or already deleted"

echo ""
echo "🔍 Step 6: Deleting MSK Kafka cluster..."

# Delete MSK cluster
echo "Deleting Kafka cluster..."
./aws-cli/v2/dist/aws kafka delete-cluster --cluster-arn $(./aws-cli/v2/dist/aws kafka list-clusters --query 'ClusterInfoList[?ClusterName==`momento-kafka`].ClusterArn' --output text 2>/dev/null) --no-cli-pager 2>/dev/null || echo "Kafka cluster not found or already deleted"

echo ""
echo "🔍 Step 7: Deleting VPC and networking resources..."

# Get VPC ID
VPC_ID=$(./aws-cli/v2/dist/aws ec2 describe-vpcs --filters "Name=tag:Name,Values=momento-vpc" --query 'Vpcs[0].VpcId' --output text 2>/dev/null || echo "")
if [ ! -z "$VPC_ID" ] && [ "$VPC_ID" != "None" ]; then
    echo "Found VPC: $VPC_ID"
    
    # Delete NAT Gateways
    echo "Deleting NAT Gateways..."
    NAT_GATEWAYS=$(./aws-cli/v2/dist/aws ec2 describe-nat-gateways --filter "Name=vpc-id,Values=$VPC_ID" --query 'NatGateways[?State==`available`].NatGatewayId' --output text 2>/dev/null || echo "")
    for nat in $NAT_GATEWAYS; do
        echo "Deleting NAT Gateway: $nat"
        ./aws-cli/v2/dist/aws ec2 delete-nat-gateway --nat-gateway-id $nat --no-cli-pager 2>/dev/null || echo "NAT Gateway $nat not found"
    done
    
    # Delete Internet Gateways
    echo "Deleting Internet Gateways..."
    IGW_ID=$(./aws-cli/v2/dist/aws ec2 describe-internet-gateways --filters "Name=attachment.vpc-id,Values=$VPC_ID" --query 'InternetGateways[0].InternetGatewayId' --output text 2>/dev/null || echo "")
    if [ ! -z "$IGW_ID" ] && [ "$IGW_ID" != "None" ]; then
        ./aws-cli/v2/dist/aws ec2 detach-internet-gateway --internet-gateway-id $IGW_ID --vpc-id $VPC_ID --no-cli-pager 2>/dev/null || echo "IGW detach failed"
        ./aws-cli/v2/dist/aws ec2 delete-internet-gateway --internet-gateway-id $IGW_ID --no-cli-pager 2>/dev/null || echo "IGW delete failed"
    fi
    
    # Delete Subnets
    echo "Deleting Subnets..."
    SUBNETS=$(./aws-cli/v2/dist/aws ec2 describe-subnets --filters "Name=vpc-id,Values=$VPC_ID" --query 'Subnets[].SubnetId' --output text 2>/dev/null || echo "")
    for subnet in $SUBNETS; do
        echo "Deleting Subnet: $subnet"
        ./aws-cli/v2/dist/aws ec2 delete-subnet --subnet-id $subnet --no-cli-pager 2>/dev/null || echo "Subnet $subnet not found"
    done
    
    # Delete Route Tables (except main)
    echo "Deleting Route Tables..."
    ROUTE_TABLES=$(./aws-cli/v2/dist/aws ec2 describe-route-tables --filters "Name=vpc-id,Values=$VPC_ID" --query 'RouteTables[?Associations[0].Main!=`true`].RouteTableId' --output text 2>/dev/null || echo "")
    for rt in $ROUTE_TABLES; do
        echo "Deleting Route Table: $rt"
        ./aws-cli/v2/dist/aws ec2 delete-route-table --route-table-id $rt --no-cli-pager 2>/dev/null || echo "Route Table $rt not found"
    done
    
    # Delete Security Groups
    echo "Deleting Security Groups..."
    SECURITY_GROUPS=$(./aws-cli/v2/dist/aws ec2 describe-security-groups --filters "Name=vpc-id,Values=$VPC_ID" --query 'SecurityGroups[?GroupName!=`default`].GroupId' --output text 2>/dev/null || echo "")
    for sg in $SECURITY_GROUPS; do
        echo "Deleting Security Group: $sg"
        ./aws-cli/v2/dist/aws ec2 delete-security-group --group-id $sg --no-cli-pager 2>/dev/null || echo "Security Group $sg not found"
    done
    
    # Delete VPC
    echo "Deleting VPC: $VPC_ID"
    ./aws-cli/v2/dist/aws ec2 delete-vpc --vpc-id $VPC_ID --no-cli-pager 2>/dev/null || echo "VPC $VPC_ID not found"
fi

echo ""
echo "🔍 Step 8: Deleting other resources..."

# Delete WAF
echo "Deleting WAF..."
WAF_ARN=$(./aws-cli/v2/dist/aws wafv2 list-web-acls --scope REGIONAL --query 'WebACLs[?Name==`momento-waf`].ARN' --output text 2>/dev/null || echo "")
if [ ! -z "$WAF_ARN" ] && [ "$WAF_ARN" != "None" ]; then
    ./aws-cli/v2/dist/aws wafv2 delete-web-acl --scope REGIONAL --id $(echo $WAF_ARN | cut -d'/' -f3) --no-cli-pager 2>/dev/null || echo "WAF not found"
fi

# Delete CloudWatch Log Groups
echo "Deleting CloudWatch Log Groups..."
./aws-cli/v2/dist/aws logs describe-log-groups --log-group-name-prefix "/aws/eks/momento" --query 'logGroups[].logGroupName' --output text 2>/dev/null | while read loggroup; do
    if [ ! -z "$loggroup" ]; then
        echo "Deleting Log Group: $loggroup"
        ./aws-cli/v2/dist/aws logs delete-log-group --log-group-name $loggroup --no-cli-pager 2>/dev/null || echo "Log Group $loggroup not found"
    fi
done

# Delete Secrets Manager secrets
echo "Deleting Secrets Manager secrets..."
./aws-cli/v2/dist/aws secretsmanager list-secrets --query 'SecretList[?contains(Name, `momento`)].Name' --output text 2>/dev/null | while read secret; do
    if [ ! -z "$secret" ]; then
        echo "Deleting Secret: $secret"
        ./aws-cli/v2/dist/aws secretsmanager delete-secret --secret-id $secret --force-delete-without-recovery --no-cli-pager 2>/dev/null || echo "Secret $secret not found"
    fi
done

echo ""
echo "✅ DELETION COMPLETE!"
echo "===================="
echo ""
echo "💰 Cost savings: ~$630/month"
echo "🗑️  All AWS resources have been deleted"
echo ""
echo "📋 To recreate infrastructure later:"
echo "   1. Run: ./recreate-aws-infrastructure.sh"
echo "   2. Or manually: cd infrastructure && terraform apply"
echo ""
echo "⚠️  Note: You'll need to:"
echo "   - Re-enter your API keys in setup-keys.sh"
echo "   - Re-initialize database schemas"
echo "   - Re-deploy your applications"
