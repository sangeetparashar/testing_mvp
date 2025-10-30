# 🚀 AWS Production Setup for Momento MVP

## 📋 **Required AWS Services & API Keys**

### **1. Core Infrastructure**

#### **EKS (Kubernetes)**
```bash
# EKS Cluster Configuration
AWS_REGION=us-east-1
EKS_CLUSTER_NAME=momento-cluster
EKS_CLUSTER_VERSION=1.28

# Required IAM Roles
EKS_CLUSTER_ROLE_ARN=arn:aws:iam::ACCOUNT:role/AmazonEKSClusterRole
EKS_NODE_ROLE_ARN=arn:aws:iam::ACCOUNT:role/AmazonEKSNodeRole
```

#### **RDS (PostgreSQL)**
```bash
# Database Configuration
RDS_INSTANCE_ID=momento-db
RDS_ENGINE=postgres
RDS_ENGINE_VERSION=15.4
RDS_INSTANCE_CLASS=db.t3.micro
RDS_ALLOCATED_STORAGE=20
RDS_MAX_ALLOCATED_STORAGE=100

# Database Credentials
DB_NAME=momento_prod
DB_USERNAME=momento_admin
DB_PASSWORD=your_secure_password_here
DB_PORT=5432
```

#### **ElastiCache (Redis)**
```bash
# Redis Configuration
REDIS_CLUSTER_ID=momento-redis
REDIS_NODE_TYPE=cache.t3.micro
REDIS_NUM_CACHE_NODES=2
REDIS_PASSWORD=your_redis_password_here
```

### **2. Application Services**

#### **API Gateway**
```bash
# API Gateway Configuration
API_GATEWAY_NAME=momento-api
API_GATEWAY_STAGE=prod
API_GATEWAY_DOMAIN=api.momento.com

# CORS Configuration
CORS_ALLOW_ORIGINS=["https://app.momento.com", "https://mobile.momento.com"]
CORS_ALLOW_METHODS=["GET", "POST", "PUT", "DELETE", "OPTIONS"]
CORS_ALLOW_HEADERS=["*"]
```

#### **Application Load Balancer**
```bash
# ALB Configuration
ALB_NAME=momento-alb
ALB_INTERNAL=false
ALB_IDLE_TIMEOUT=60
ALB_DELETION_PROTECTION=false
```

#### **CloudFront (CDN)**
```bash
# CDN Configuration
CLOUDFRONT_DISTRIBUTION_ID=E...
CLOUDFRONT_DOMAIN=cdn.momento.com
CLOUDFRONT_PRICE_CLASS=PriceClass_100
```

### **3. Security & Monitoring**

#### **WAF (Web Application Firewall)**
```bash
# WAF Configuration
WAF_WEB_ACL_NAME=momento-waf
WAF_WEB_ACL_ID=arn:aws:wafv2:us-east-1:ACCOUNT:regional/webacl/momento-waf/...

# Rate Limiting Rules
WAF_RATE_LIMIT_RULE=1000  # requests per 5 minutes per IP
WAF_BLOCKED_IPS=["192.168.1.1/32"]  # blocked IP ranges
```

#### **CloudWatch & X-Ray**
```bash
# Monitoring Configuration
CLOUDWATCH_LOG_GROUP=/aws/eks/momento-cluster
CLOUDWATCH_RETENTION_DAYS=30
X_RAY_DAEMON_ADDRESS=127.0.0.1:2000

# Alarms
CLOUDWATCH_CPU_ALARM_THRESHOLD=80
CLOUDWATCH_MEMORY_ALARM_THRESHOLD=85
CLOUDWATCH_ERROR_RATE_ALARM_THRESHOLD=5
```

#### **Secrets Manager**
```bash
# Secrets Configuration
SECRETS_MANAGER_ARN=arn:aws:secretsmanager:us-east-1:ACCOUNT:secret:momento-secrets-...

# Stored Secrets
JWT_SECRET=your_jwt_secret_key_here
JWT_REFRESH_SECRET=your_refresh_secret_key_here
DB_PASSWORD=your_secure_db_password
REDIS_PASSWORD=your_redis_password
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
```

### **4. Third-Party API Keys**

#### **Web3 & Blockchain**
```bash
# Solana Configuration
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
SOLANA_DEVNET_URL=https://api.devnet.solana.com
SOLANA_PROGRAM_ID=your_program_id
SOLANA_WALLET_PRIVATE_KEY=...

# Enhanced RPC
HELIUS_API_KEY=...
QUICKNODE_API_KEY=...
ALCHEMY_API_KEY=...

# DEX & Trading
JUPITER_API_KEY=...
RAYDIUM_API_KEY=...
ORCA_API_KEY=...

# Price Feeds
PYTH_NETWORK_API_KEY=...
CHAINLINK_API_KEY=...
COINGECKO_API_KEY=...
```

#### **Authentication & KYC**
```bash
# OAuth Providers
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
TWITTER_API_KEY=...
TWITTER_API_SECRET=...
DISCORD_CLIENT_ID=...
DISCORD_CLIENT_SECRET=...

# KYC Integration
VERIFF_PUBLIC_KEY=...
VERIFF_PRIVATE_KEY=...
VERIFF_WEBHOOK_SECRET=...
```

#### **Payment & Wallet**
```bash
# WalletConnect
WALLETCONNECT_PROJECT_ID=...
WALLETCONNECT_RELAY_URL=wss://relay.walletconnect.com

# Fiat On/Off-Ramp
CIRCLE_API_KEY=...
CIRCLE_WEBHOOK_SECRET=...
COINBASE_API_KEY=...
COINBASE_WEBHOOK_SECRET=...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

## 🏗️ **Infrastructure Setup Steps**

### **Step 1: AWS Account Setup**
```bash
# 1. Create AWS Account
# 2. Set up billing alerts
# 3. Create IAM user with admin access
# 4. Configure AWS CLI

aws configure
AWS Access Key ID [None]: AKIA...
AWS Secret Access Key [None]: ...
Default region name [None]: us-east-1
Default output format [None]: json
```

### **Step 2: EKS Cluster Creation**
```bash
# Create EKS cluster
eksctl create cluster \
  --name momento-cluster \
  --region us-east-1 \
  --nodegroup-name general \
  --node-type t3.medium \
  --nodes 2 \
  --nodes-min 1 \
  --nodes-max 4 \
  --managed
```

### **Step 3: Database Setup**
```bash
# Create RDS PostgreSQL instance
aws rds create-db-instance \
  --db-instance-identifier momento-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --engine-version 15.4 \
  --allocated-storage 20 \
  --max-allocated-storage 100 \
  --master-username momento_admin \
  --master-user-password your_secure_password \
  --vpc-security-group-ids sg-... \
  --db-subnet-group-name momento-db-subnet-group
```

### **Step 4: Redis Setup**
```bash
# Create ElastiCache Redis cluster
aws elasticache create-cache-cluster \
  --cache-cluster-id momento-redis \
  --cache-node-type cache.t3.micro \
  --num-cache-nodes 2 \
  --engine redis \
  --engine-version 7.0 \
  --port 6379 \
  --vpc-security-group-ids sg-... \
  --subnet-group-name momento-redis-subnet-group
```

### **Step 5: Application Deployment**
```bash
# Deploy services to EKS
kubectl apply -f k8s/auth-service.yaml
kubectl apply -f k8s/token-service.yaml
kubectl apply -f k8s/trade-service.yaml
kubectl apply -f k8s/ingress.yaml
```

## 📊 **Estimated Monthly Costs**

### **AWS Infrastructure**
- **EKS Cluster**: $200-500/month
- **RDS PostgreSQL**: $100-300/month
- **ElastiCache Redis**: $50-150/month
- **Application Load Balancer**: $20-50/month
- **CloudFront CDN**: $50-200/month
- **API Gateway**: $50-150/month
- **CloudWatch**: $50-100/month
- **WAF**: $10-50/month
- **Total**: $530-1,500/month

### **Third-Party Services**
- **Veriff KYC**: $0.50-2.00 per verification
- **Circle Payments**: 0.3% + $0.30 per transaction
- **Analytics**: $50-200/month
- **Total**: $100-500/month + transaction fees

## 🚀 **Next Steps**

### **Phase 1: Infrastructure (Week 1-2)**
1. Set up AWS account and billing
2. Create EKS cluster
3. Set up RDS and Redis
4. Configure monitoring and logging
5. Set up CI/CD pipeline

### **Phase 2: Application Deployment (Week 3-4)**
1. Containerize services
2. Deploy to EKS
3. Set up load balancer
4. Configure API Gateway
5. Set up SSL certificates

### **Phase 3: Integration (Week 5-6)**
1. Integrate third-party APIs
2. Set up authentication
3. Configure payment processing
4. Deploy smart contracts
5. Set up monitoring

### **Phase 4: Testing & Launch (Week 7-8)**
1. Load testing
2. Security audit
3. Performance optimization
4. User acceptance testing
5. Production launch

## 📞 **Support & Resources**

### **AWS Documentation**
- [EKS User Guide](https://docs.aws.amazon.com/eks/latest/userguide/)
- [RDS User Guide](https://docs.aws.amazon.com/rds/latest/userguide/)
- [ElastiCache User Guide](https://docs.aws.amazon.com/elasticache/latest/red-ug/)

### **Third-Party Documentation**
- [Circle API Docs](https://developers.circle.com/)
- [Veriff API Docs](https://docs.veriff.com/)
- [Jupiter API Docs](https://docs.jup.ag/)

This setup provides a production-ready infrastructure that can scale with your user base and handle real transactions securely. 