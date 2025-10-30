#!/bin/bash

# =================================================================
# MOMENTO MVP - AWS CLOUDSHELL DATABASE INITIALIZATION
# =================================================================
# This script sets up environment variables for database initialization
# from within AWS CloudShell (which has access to private resources)

echo "🌤️  Setting up CloudShell environment for database initialization..."

# =================================================================
# RETRIEVE DATABASE ENDPOINTS FROM TERRAFORM
# =================================================================

# Get current region (CloudShell auto-detects this)
export AWS_REGION=$(aws configure get region 2>/dev/null || echo "us-east-1")
echo "📍 AWS Region: $AWS_REGION"

# =================================================================
# DATABASE CONFIGURATION
# =================================================================

# PostgreSQL Aurora (Private access from CloudShell)
export POSTGRES_HOST="momento-postgresql.cluster-cyj26awwote7.us-east-1.rds.amazonaws.com"
export POSTGRES_PORT="5432"
export POSTGRES_DB="momento"
export POSTGRES_USER="momento_admin"
export POSTGRES_PASSWORD="momento_ASJVCT_94938719"  # From terraform outputs
export DATABASE_URL="postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${POSTGRES_HOST}:${POSTGRES_PORT}/${POSTGRES_DB}"

# MongoDB on EC2 (Private access from CloudShell)
export MONGODB_HOST="10.0.1.174"  # Private IP, accessible from CloudShell
export MONGODB_PORT="27017"
export MONGODB_DB="momento"
export MONGODB_USER="momento_app"
export MONGODB_PASSWORD="momento_ASJVCT_94938719"
export MONGODB_URI="mongodb://${MONGODB_USER}:${MONGODB_PASSWORD}@${MONGODB_HOST}:${MONGODB_PORT}/${MONGODB_DB}"

# Redis ElastiCache (Private access from CloudShell)
export REDIS_HOST="momento-redis.fyjnif.ng.0001.use1.cache.amazonaws.com"
export REDIS_PORT="6379"
export REDIS_URL="redis://${REDIS_HOST}:${REDIS_PORT}"

# =================================================================
# VERIFICATION
# =================================================================

echo "✅ Environment configured for CloudShell!"
echo ""
echo "🔗 Database Endpoints (Private Network Access):"
echo "PostgreSQL: ${POSTGRES_HOST}:${POSTGRES_PORT}"
echo "MongoDB:    ${MONGODB_HOST}:${MONGODB_PORT}"
echo "Redis:      ${REDIS_HOST}:${REDIS_PORT}"
echo ""
echo "🚀 Ready to initialize databases!"
echo "   Run: npm install && npm run init"
echo ""

