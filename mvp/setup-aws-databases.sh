#!/bin/bash

echo "🗄️ Setting up Momento AWS Database Connections"
echo "=============================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_success() {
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

# Get Terraform outputs
cd infrastructure

print_info "Getting AWS infrastructure details..."
POSTGRESQL_ENDPOINT=$(terraform output -raw postgresql_endpoint)
REDIS_ENDPOINT=$(terraform output -raw redis_endpoint)
EKS_ENDPOINT=$(terraform output -raw cluster_endpoint)

# Get MongoDB IP (from EC2 instance)
MONGODB_IP=$(terraform state show 'aws_instance.mongodb[0]' | grep private_ip | head -1 | awk '{print $3}' | tr -d '"')

cd ..

print_info "Found AWS Resources:"
echo "PostgreSQL: $POSTGRESQL_ENDPOINT"
echo "MongoDB: $MONGODB_IP:27017"
echo "Redis: $REDIS_ENDPOINT"
echo "EKS: $EKS_ENDPOINT"
echo ""

# Create AWS environment configuration
print_info "Creating AWS database environment configuration..."

cat > setup-aws-env.sh << EOF
#!/bin/bash

# =================================================================
# MOMENTO MVP - AWS DATABASE CONFIGURATION
# =================================================================
# Source this file to connect services to deployed AWS infrastructure

echo "🗄️ Setting up AWS database connections..."

# =================================================================
# AWS DEPLOYED DATABASE CONNECTIONS
# =================================================================

# PostgreSQL Aurora (Deployed)
export DATABASE_URL="postgresql://momento_admin:\${POSTGRES_PASSWORD}@${POSTGRESQL_ENDPOINT}:5432/momento"
export POSTGRES_HOST="${POSTGRESQL_ENDPOINT}"
export POSTGRES_PORT="5432"
export POSTGRES_DB="momento"
export POSTGRES_USER="momento_admin"
export POSTGRES_PASSWORD="momento_ASJVCT_94938719"  # From terraform.tfvars

# MongoDB on EC2 (Deployed)  
export MONGODB_URI="mongodb://momento_app:\${MONGODB_PASSWORD}@${MONGODB_IP}:27017/momento"
export MONGODB_HOST="${MONGODB_IP}"
export MONGODB_PORT="27017"
export MONGODB_DB="momento"
export MONGODB_USER="momento_app"
export MONGODB_PASSWORD="momento_ASJVCT_94938719"  # From terraform.tfvars

# Redis ElastiCache (Deployed)
export REDIS_URL="redis://${REDIS_ENDPOINT}:6379"
export REDIS_HOST="${REDIS_ENDPOINT}"
export REDIS_PORT="6379"

# =================================================================
# KAFKA MSK (Deployed)
# =================================================================
export KAFKA_BROKERS="${KAFKA_BROKERS:-localhost:9092}"
export KAFKA_SSL="true"
export KAFKA_SASL="false"

# =================================================================
# AWS CONFIGURATION
# =================================================================
export AWS_REGION="us-east-1"
export EKS_CLUSTER_ENDPOINT="${EKS_ENDPOINT}"

# =================================================================
# API KEYS (Still needed from your setup-keys.sh)
# =================================================================
# Circle API Keys
export CIRCLE_API_KEY_SANDBOX="\${CIRCLE_API_KEY_SANDBOX:-YOUR_CIRCLE_KEY_HERE}"
export CIRCLE_ENTITY_ID_SANDBOX="\${CIRCLE_ENTITY_ID_SANDBOX:-YOUR_CIRCLE_ENTITY_ID_HERE}"

# Veriff API Keys  
export VERIFF_API_KEY_SANDBOX="\${VERIFF_API_KEY_SANDBOX:-YOUR_VERIFF_API_KEY_HERE}"
export VERIFF_SECRET_KEY_SANDBOX="\${VERIFF_SECRET_KEY_SANDBOX:-YOUR_VERIFF_SECRET_KEY_HERE}"

# Solana Keys
export SOLANA_WALLET_PRIVATE_KEY="\${SOLANA_WALLET_PRIVATE_KEY:-YOUR_SOLANA_PRIVATE_KEY_HERE}"
export SOLANA_RPC_URL="https://api.devnet.solana.com"

# Security Keys
export JWT_SECRET="momento_super_secret_jwt_key_min_32_chars_here_for_security_2024"
export ENCRYPTION_KEY="momento_encryption_key_32_chars_"

# Development
export NODE_ENV="development"
export LOG_LEVEL="info"

echo "✅ AWS database connections configured!"
echo ""
echo "🔗 Database Endpoints:"
echo "PostgreSQL: \${POSTGRES_HOST}:5432"
echo "MongoDB: \${MONGODB_HOST}:27017" 
echo "Redis: \${REDIS_HOST}:6379"
echo ""
EOF

chmod +x setup-aws-env.sh

print_success "Created setup-aws-env.sh with AWS database connections!"
echo ""

# Create database initialization script
print_info "Creating database initialization script..."

cat > initialize-databases.sh << EOF
#!/bin/bash

echo "🗄️ Initializing Momento Databases"
echo "================================="

# Source AWS environment
source setup-aws-env.sh

echo "🐘 Initializing PostgreSQL database..."
echo "Connecting to: \$POSTGRES_HOST"

# Initialize PostgreSQL schema
PGPASSWORD=\$POSTGRES_PASSWORD psql -h \$POSTGRES_HOST -U \$POSTGRES_USER -d \$POSTGRES_DB -f services/database-schemas.sql

if [ \$? -eq 0 ]; then
    echo "✅ PostgreSQL schema created successfully!"
else
    echo "❌ PostgreSQL schema creation failed. Check connection and credentials."
fi

echo ""
echo "🍃 Initializing MongoDB collections..."
echo "Connecting to: \$MONGODB_HOST"

# Initialize MongoDB collections
mongo "\$MONGODB_URI" services/mongodb-schemas.js

if [ \$? -eq 0 ]; then
    echo "✅ MongoDB collections created successfully!"
else
    echo "❌ MongoDB initialization failed. Check connection and credentials."
fi

echo ""
echo "🎯 Database initialization complete!"
echo "You can now start the services with: ./demo-start-all.sh"
EOF

chmod +x initialize-databases.sh

print_success "Created initialize-databases.sh for database setup!"
echo ""

print_info "NEXT STEPS:"
echo "1. Source AWS environment: source setup-aws-env.sh"
echo "2. Initialize databases: ./initialize-databases.sh"
echo "3. Source your API keys: source setup-keys.sh"
echo "4. Start services: ./demo-start-all.sh"
echo ""

print_warning "NOTE: You still need to add your Circle, Veriff, and Solana API keys!"
echo "Edit setup-keys.sh with your real API keys, then source both files."
echo ""

print_success "AWS database configuration complete!"

