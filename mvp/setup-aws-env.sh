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
export DATABASE_URL="postgresql://momento_admin:${POSTGRES_PASSWORD}@momento-postgresql.cluster-cyj26awwote7.us-east-1.rds.amazonaws.com:5432/momento"
export POSTGRES_HOST="momento-postgresql.cluster-cyj26awwote7.us-east-1.rds.amazonaws.com"
export POSTGRES_PORT="5432"
export POSTGRES_DB="momento"
export POSTGRES_USER="momento_admin"
export POSTGRES_PASSWORD="momento_ASJVCT_94938719"  # From terraform.tfvars

# MongoDB on EC2 (Deployed)  
export MONGODB_URI="mongodb://momento_app:${MONGODB_PASSWORD}@10.0.1.174:27017/momento"
export MONGODB_HOST="10.0.1.174"
export MONGODB_PORT="27017"
export MONGODB_DB="momento"
export MONGODB_USER="momento_app"
export MONGODB_PASSWORD="momento_ASJVCT_94938719"  # From terraform.tfvars

# Redis ElastiCache (Deployed)
export REDIS_URL="redis://momento-redis.fyjnif.ng.0001.use1.cache.amazonaws.com:6379"
export REDIS_HOST="momento-redis.fyjnif.ng.0001.use1.cache.amazonaws.com"
export REDIS_PORT="6379"

# =================================================================
# KAFKA MSK (Deployed)
# =================================================================
export KAFKA_BROKERS="localhost:9092"
export KAFKA_SSL="true"
export KAFKA_SASL="false"

# =================================================================
# AWS CONFIGURATION
# =================================================================
export AWS_REGION="us-east-1"
export EKS_CLUSTER_ENDPOINT="https://D9D64FE7BFCA58DAA16D9815813A39A6.gr7.us-east-1.eks.amazonaws.com"

# =================================================================
# API KEYS (Still needed from your setup-keys.sh)
# =================================================================
# Circle API Keys
export CIRCLE_API_KEY_SANDBOX="${CIRCLE_API_KEY_SANDBOX:-YOUR_CIRCLE_KEY_HERE}"
export CIRCLE_ENTITY_ID_SANDBOX="${CIRCLE_ENTITY_ID_SANDBOX:-YOUR_CIRCLE_ENTITY_ID_HERE}"

# Veriff API Keys  
export VERIFF_API_KEY_SANDBOX="${VERIFF_API_KEY_SANDBOX:-YOUR_VERIFF_API_KEY_HERE}"
export VERIFF_SECRET_KEY_SANDBOX="${VERIFF_SECRET_KEY_SANDBOX:-YOUR_VERIFF_SECRET_KEY_HERE}"

# Solana Keys
export SOLANA_WALLET_PRIVATE_KEY="${SOLANA_WALLET_PRIVATE_KEY:-YOUR_SOLANA_PRIVATE_KEY_HERE}"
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
echo "PostgreSQL: ${POSTGRES_HOST}:5432"
echo "MongoDB: ${MONGODB_HOST}:27017" 
echo "Redis: ${REDIS_HOST}:6379"
echo ""
