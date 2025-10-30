#!/bin/bash

set -e

echo "🚀 Deploying Momento MVP to AWS..."

# Configuration
AWS_REGION=${AWS_REGION:-"us-east-1"}
EKS_CLUSTER_NAME=${EKS_CLUSTER_NAME:-"momento-cluster"}
ECR_REPOSITORY=${ECR_REPOSITORY:-"momento"}
NAMESPACE=${NAMESPACE:-"momento"}

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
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

# Check prerequisites
check_prerequisites() {
    echo "🔍 Checking prerequisites..."
    
    # Check AWS CLI
    if ! command -v aws &> /dev/null; then
        print_error "AWS CLI is not installed. Please install it first."
        exit 1
    fi
    
    # Check kubectl
    if ! command -v kubectl &> /dev/null; then
        print_error "kubectl is not installed. Please install it first."
        exit 1
    fi
    
    # Check eksctl
    if ! command -v eksctl &> /dev/null; then
        print_error "eksctl is not installed. Please install it first."
        exit 1
    fi
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install it first."
        exit 1
    fi
    
    print_status "All prerequisites are installed"
}

# Create EKS cluster
create_eks_cluster() {
    echo "🏗️  Creating EKS cluster..."
    
    eksctl create cluster \
        --name $EKS_CLUSTER_NAME \
        --region $AWS_REGION \
        --nodegroup-name general \
        --node-type t3.medium \
        --nodes 2 \
        --nodes-min 1 \
        --nodes-max 4 \
        --managed \
        --with-oidc
    
    print_status "EKS cluster created successfully"
}

# Create ECR repositories
create_ecr_repositories() {
    echo "📦 Creating ECR repositories..."
    
    # Create repositories for each service
    aws ecr create-repository --repository-name $ECR_REPOSITORY/auth-service --region $AWS_REGION
    aws ecr create-repository --repository-name $ECR_REPOSITORY/token-service --region $AWS_REGION
    aws ecr create-repository --repository-name $ECR_REPOSITORY/trade-service --region $AWS_REGION
    
    print_status "ECR repositories created successfully"
}

# Build and push Docker images
build_and_push_images() {
    echo "🐳 Building and pushing Docker images..."
    
    # Get ECR login token
    aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $(aws sts get-caller-identity --query Account --output text).dkr.ecr.$AWS_REGION.amazonaws.com
    
    # Build and push auth service
    echo "Building auth service..."
    docker build -t $ECR_REPOSITORY/auth-service:latest services/auth-service/
    docker tag $ECR_REPOSITORY/auth-service:latest $(aws sts get-caller-identity --query Account --output text).dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY/auth-service:latest
    docker push $(aws sts get-caller-identity --query Account --output text).dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY/auth-service:latest
    
    # Build and push token service
    echo "Building token service..."
    docker build -t $ECR_REPOSITORY/token-service:latest services/token-service/
    docker tag $ECR_REPOSITORY/token-service:latest $(aws sts get-caller-identity --query Account --output text).dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY/token-service:latest
    docker push $(aws sts get-caller-identity --query Account --output text).dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY/token-service:latest
    
    # Build and push trade service
    echo "Building trade service..."
    docker build -t $ECR_REPOSITORY/trade-service:latest services/trade-service/
    docker tag $ECR_REPOSITORY/trade-service:latest $(aws sts get-caller-identity --query Account --output text).dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY/trade-service:latest
    docker push $(aws sts get-caller-identity --query Account --output text).dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY/trade-service:latest
    
    print_status "Docker images built and pushed successfully"
}

# Create Kubernetes namespace
create_namespace() {
    echo "📁 Creating Kubernetes namespace..."
    
    kubectl create namespace $NAMESPACE --dry-run=client -o yaml | kubectl apply -f -
    
    print_status "Namespace created successfully"
}

# Create Kubernetes secrets
create_secrets() {
    echo "🔐 Creating Kubernetes secrets..."
    
    # Create secrets from environment variables
    kubectl create secret generic momento-secrets \
        --from-literal=jwt-secret="${JWT_SECRET:-your-jwt-secret}" \
        --from-literal=jwt-refresh-secret="${JWT_REFRESH_SECRET:-your-refresh-secret}" \
        --from-literal=db-password="${DB_PASSWORD:-your-db-password}" \
        --from-literal=redis-password="${REDIS_PASSWORD:-your-redis-password}" \
        --from-literal=solana-program-id="${SOLANA_PROGRAM_ID:-your-program-id}" \
        --from-literal=pyth-api-key="${PYTH_API_KEY:-your-pyth-key}" \
        --from-literal=jupiter-api-key="${JUPITER_API_KEY:-your-jupiter-key}" \
        --from-literal=circle-api-key="${CIRCLE_API_KEY:-your-circle-key}" \
        --from-literal=circle-webhook-secret="${CIRCLE_WEBHOOK_SECRET:-your-webhook-secret}" \
        --namespace=$NAMESPACE \
        --dry-run=client -o yaml | kubectl apply -f -
    
    print_status "Secrets created successfully"
}

# Deploy services to Kubernetes
deploy_services() {
    echo "🚀 Deploying services to Kubernetes..."
    
    # Update image references in YAML files
    ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
    
    # Deploy auth service
    sed "s|momento/auth-service:latest|$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY/auth-service:latest|g" k8s/auth-service.yaml | kubectl apply -f -
    
    # Deploy token service
    sed "s|momento/token-service:latest|$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY/token-service:latest|g" k8s/token-service.yaml | kubectl apply -f -
    
    # Deploy trade service
    sed "s|momento/trade-service:latest|$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY/trade-service:latest|g" k8s/trade-service.yaml | kubectl apply -f -
    
    print_status "Services deployed successfully"
}

# Wait for services to be ready
wait_for_services() {
    echo "⏳ Waiting for services to be ready..."
    
    kubectl wait --for=condition=available --timeout=300s deployment/auth-service -n $NAMESPACE
    kubectl wait --for=condition=available --timeout=300s deployment/token-service -n $NAMESPACE
    kubectl wait --for=condition=available --timeout=300s deployment/trade-service -n $NAMESPACE
    
    print_status "All services are ready"
}

# Get service URLs
get_service_urls() {
    echo "🌐 Getting service URLs..."
    
    # Get ALB URL
    ALB_URL=$(kubectl get ingress -n $NAMESPACE -o jsonpath='{.items[0].status.loadBalancer.ingress[0].hostname}')
    
    echo ""
    echo "🎉 Deployment completed successfully!"
    echo ""
    echo "📊 Service URLs:"
    echo "   Auth Service:    https://$ALB_URL/api/v1/auth"
    echo "   Token Service:   https://$ALB_URL/api/v1/tokens"
    echo "   Trade Service:   https://$ALB_URL/api/v1/trade"
    echo "   Health Check:    https://$ALB_URL/health"
    echo ""
    echo "🔧 Useful commands:"
    echo "   kubectl get pods -n $NAMESPACE"
    echo "   kubectl logs -f deployment/auth-service -n $NAMESPACE"
    echo "   kubectl describe ingress -n $NAMESPACE"
    echo ""
}

# Main deployment function
main() {
    echo "🚀 Starting Momento MVP AWS deployment..."
    echo ""
    
    check_prerequisites
    
    # Check if cluster exists
    if ! eksctl get cluster --name $EKS_CLUSTER_NAME --region $AWS_REGION &> /dev/null; then
        create_eks_cluster
    else
        print_warning "EKS cluster already exists, skipping creation"
    fi
    
    create_ecr_repositories
    build_and_push_images
    create_namespace
    create_secrets
    deploy_services
    wait_for_services
    get_service_urls
}

# Run main function
main "$@" 