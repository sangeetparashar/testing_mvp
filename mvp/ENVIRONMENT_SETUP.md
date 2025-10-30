# 🔧 Environment Variables Setup Guide

## **Quick Setup Commands**

```bash
# Run this script to create all .env files
cd mvp
chmod +x setup-env.sh
./setup-env.sh
```

## **Service Environment Variables**

### **Auth Service (.env)**
```env
NODE_ENV=development
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=momento
DB_USER=postgres
DB_PASSWORD=password
JWT_SECRET=momento_jwt_secret_key_change_in_production
JWT_REFRESH_SECRET=momento_refresh_secret_key_change_in_production
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
TWITTER_API_KEY=your_twitter_api_key
TWITTER_API_SECRET=your_twitter_api_secret
DISCORD_CLIENT_ID=your_discord_client_id
DISCORD_CLIENT_SECRET=your_discord_client_secret
CORS_ORIGIN=http://localhost:19006,http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
BCRYPT_SALT_ROUNDS=12
SESSION_SECRET=momento_session_secret_change_in_production
LOG_LEVEL=info
HEALTH_CHECK_TIMEOUT=5000
```

### **Trade Service (.env)**
```env
NODE_ENV=development
PORT=3003
DB_HOST=localhost
DB_PORT=5432
DB_NAME=momento
DB_USER=postgres
DB_PASSWORD=password
SOLANA_RPC_URL=https://api.devnet.solana.com
SOLANA_WS_URL=wss://api.devnet.solana.com
SOLANA_COMMITMENT=confirmed
PROGRAM_ID_CREATOR_FACTORY=11111111111111111111111111111111
PROGRAM_ID_PRESALE=11111111111111111111111111111111
PROGRAM_ID_CREATORSWAP=11111111111111111111111111111111
JUPITER_API_URL=https://quote-api.jup.ag/v6
PYTH_NETWORK_URL=https://hermes.pyth.network
DEX_SLIPPAGE_TOLERANCE=0.5
MAX_TRANSACTION_FEE_SOL=0.01
CORS_ORIGIN=http://localhost:19006,http://localhost:3000
LOG_LEVEL=info
HEALTH_CHECK_TIMEOUT=5000
```

### **Social Service (.env)**
```env
NODE_ENV=development
PORT=3007
DB_HOST=localhost
DB_PORT=5432
DB_NAME=momento
DB_USER=postgres
DB_PASSWORD=password
MONGODB_URI=mongodb://root:password@localhost:27017/momento?authSource=admin
AWS_S3_BUCKET=momento-media-dev
AWS_S3_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
MAX_UPLOAD_SIZE=10485760
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,video/mp4
CONTENT_MODERATION_API=your_moderation_api_key
CORS_ORIGIN=http://localhost:19006,http://localhost:3000
LOG_LEVEL=info
HEALTH_CHECK_TIMEOUT=5000
```

### **KYC Service (.env)**
```env
NODE_ENV=development
PORT=3005
DB_HOST=localhost
DB_PORT=5432
DB_NAME=momento
DB_USER=postgres
DB_PASSWORD=password
VERIFF_API_KEY=your_veriff_api_key
VERIFF_SECRET_KEY=your_veriff_secret_key
VERIFF_BASE_URL=https://stationapi.veriff.com
VERIFF_WEBHOOK_SECRET=your_veriff_webhook_secret
KYC_SESSION_TIMEOUT=3600000
MAX_RETRY_ATTEMPTS=3
CORS_ORIGIN=http://localhost:19006,http://localhost:3000
LOG_LEVEL=info
HEALTH_CHECK_TIMEOUT=5000
```

### **Wallet Service (.env)**
```env
NODE_ENV=development
PORT=3004
DB_HOST=localhost
DB_PORT=5432
DB_NAME=momento
DB_USER=postgres
DB_PASSWORD=password
SOLANA_RPC_URL=https://api.devnet.solana.com
SOLANA_WS_URL=wss://api.devnet.solana.com
WALLET_ENCRYPTION_KEY=momento_wallet_encryption_key_32_chars
MASTER_WALLET_PRIVATE_KEY=your_master_wallet_private_key
CORS_ORIGIN=http://localhost:19006,http://localhost:3000
LOG_LEVEL=info
HEALTH_CHECK_TIMEOUT=5000
```

### **Presale Service (.env)**
```env
NODE_ENV=development
PORT=3006
DB_HOST=localhost
DB_PORT=5432
DB_NAME=momento
DB_USER=postgres
DB_PASSWORD=password
SOLANA_RPC_URL=https://api.devnet.solana.com
PROGRAM_ID_PRESALE=11111111111111111111111111111111
PRESALE_WALLET_PRIVATE_KEY=your_presale_wallet_private_key
CIRCLE_API_KEY=your_circle_api_key
CIRCLE_SECRET_KEY=your_circle_secret_key
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret
PAYMENT_TIMEOUT=600000
CORS_ORIGIN=http://localhost:19006,http://localhost:3000
LOG_LEVEL=info
HEALTH_CHECK_TIMEOUT=5000
```

### **Token Service (.env)**
```env
NODE_ENV=development
PORT=3002
DB_HOST=localhost
DB_PORT=5432
DB_NAME=momento
DB_USER=postgres
DB_PASSWORD=password
SOLANA_RPC_URL=https://api.devnet.solana.com
PROGRAM_ID_CREATOR_FACTORY=11111111111111111111111111111111
TOKEN_METADATA_PROGRAM_ID=metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s
COINGECKO_API_KEY=your_coingecko_api_key
PRICE_UPDATE_INTERVAL=30000
CORS_ORIGIN=http://localhost:19006,http://localhost:3000
LOG_LEVEL=info
HEALTH_CHECK_TIMEOUT=5000
```

### **Analytics Service (.env)**
```env
NODE_ENV=development
PORT=3008
DB_HOST=localhost
DB_PORT=5432
DB_NAME=momento
DB_USER=postgres
DB_PASSWORD=password
MONGODB_URI=mongodb://root:password@localhost:27017/momento?authSource=admin
MIXPANEL_TOKEN=your_mixpanel_token
AMPLITUDE_API_KEY=your_amplitude_api_key
DATA_RETENTION_DAYS=90
BATCH_SIZE=1000
CORS_ORIGIN=http://localhost:19006,http://localhost:3000
LOG_LEVEL=info
HEALTH_CHECK_TIMEOUT=5000
```

### **Outbox Processor Service (.env)**
```env
NODE_ENV=development
PORT=3009
DB_HOST=localhost
DB_PORT=5432
DB_NAME=momento
DB_USER=postgres
DB_PASSWORD=password
KAFKA_BROKERS=localhost:9092
KAFKA_CLIENT_ID=momento-outbox-processor
KAFKA_GROUP_ID=outbox-processor-group
PROCESSING_INTERVAL=5000
BATCH_SIZE=100
MAX_RETRY_ATTEMPTS=3
DLQ_TOPIC=momento-dlq
LOG_LEVEL=info
HEALTH_CHECK_TIMEOUT=5000
```

## **Cloud Database Configuration**

### **For AWS RDS PostgreSQL:**
```env
DB_HOST=momento-db.xxxxx.us-east-1.rds.amazonaws.com
DB_PORT=5432
DB_NAME=momento_dev
DB_USER=momento_admin
DB_PASSWORD=your_secure_password
DB_SSL=true
```

### **For MongoDB Atlas:**
```env
MONGODB_URI=mongodb+srv://momento_user:your_password@momento-cluster.xxxxx.mongodb.net/momento?retryWrites=true&w=majority
```

## **Production Considerations**

### **Security:**
- Generate strong, unique secrets for each environment
- Use AWS Secrets Manager or similar for production
- Rotate credentials regularly
- Enable SSL/TLS for all database connections

### **Performance:**
- Set appropriate connection pool sizes
- Configure timeouts based on load testing results
- Use Redis for caching in production

### **Monitoring:**
- Set LOG_LEVEL=warn or error in production
- Configure alerts for health check failures
- Monitor API response times and error rates