# 🔑 MOMENTO MVP - API KEYS SETUP GUIDE

## REQUIRED API KEYS AND CREDENTIALS

You need to obtain and configure the following API keys for the MVP to work properly:

### 🔵 CIRCLE API (Sandbox) - REQUIRED
**Where to get**: https://console.circle.com/
**Steps**:
1. Sign up for Circle Developer account
2. Create a new sandbox application
3. Copy your API key and Entity ID

**Environment Variables to Set**:
```bash
export CIRCLE_API_KEY_SANDBOX="SAND_API_KEY:your_circle_api_key_here"
export CIRCLE_ENTITY_ID_SANDBOX="your_circle_entity_id_here"
```

### ✅ VERIFF API (Sandbox) - REQUIRED  
**Where to get**: https://station.veriff.com/ (Contact sales for sandbox)
**Steps**:
1. Contact Veriff sales for sandbox access
2. Get API key and secret from dashboard
3. Configure webhook URL

**Environment Variables to Set**:
```bash
export VERIFF_API_KEY_SANDBOX="your_veriff_api_key_here"
export VERIFF_SECRET_KEY_SANDBOX="your_veriff_secret_key_here"
```

### ⚡ SOLANA DEVNET WALLET - REQUIRED
**Steps**:
1. Install Solana CLI: `sh -c "$(curl -sSfL https://release.solana.com/v1.17.0/install)"`
2. Generate new keypair: `solana-keygen new --outfile ~/.config/solana/devnet-keypair.json`
3. Get devnet SOL: `solana airdrop 2 --url devnet`
4. Export private key: `solana-keygen pubkey ~/.config/solana/devnet-keypair.json`

**Environment Variables to Set**:
```bash
export SOLANA_WALLET_PRIVATE_KEY="your_base58_private_key_here"
export SOLANA_RPC_URL="https://api.devnet.solana.com"
```

### 🔐 SECURITY KEYS - REQUIRED
**Generate random keys**:
```bash
# Generate JWT secret (32+ characters)
export JWT_SECRET="your_super_secret_jwt_key_min_32_chars_here_for_security_momento_mvp_2024"

# Generate encryption key (32 characters exactly)
export ENCRYPTION_KEY="momento_encryption_key_32_chars_"
```

### 🗄️ DATABASE CONFIGURATION
**For local development**:
```bash
export DATABASE_URL="postgresql://postgres:password@localhost:5432/momento"
export MONGODB_URI="mongodb://localhost:27017/momento"
export REDIS_URL="redis://localhost:6379"
```

### 📱 MOBILE APP KEYS (for native builds)
**Apple Developer Account**: https://developer.apple.com/
**Google Play Console**: https://play.google.com/console/

---

## 🚀 QUICK SETUP SCRIPT

Create this file as `setup-keys.sh` and run it after filling in your keys:

```bash
#!/bin/bash

echo "Setting up Momento MVP environment variables..."

# Circle API (Sandbox) - FILL IN YOUR KEYS
export CIRCLE_API_KEY_SANDBOX="SAND_API_KEY:YOUR_CIRCLE_KEY_HERE"
export CIRCLE_ENTITY_ID_SANDBOX="YOUR_CIRCLE_ENTITY_ID_HERE"

# Veriff API (Sandbox) - FILL IN YOUR KEYS  
export VERIFF_API_KEY_SANDBOX="YOUR_VERIFF_API_KEY_HERE"
export VERIFF_SECRET_KEY_SANDBOX="YOUR_VERIFF_SECRET_KEY_HERE"

# Solana Devnet - FILL IN YOUR WALLET KEY
export SOLANA_WALLET_PRIVATE_KEY="YOUR_SOLANA_PRIVATE_KEY_HERE"
export SOLANA_RPC_URL="https://api.devnet.solana.com"

# Security Keys - FILL IN YOUR KEYS
export JWT_SECRET="your_super_secret_jwt_key_min_32_chars_here_for_security_momento_mvp_2024"
export ENCRYPTION_KEY="momento_encryption_key_32_chars_"

# Database URLs (for local development)
export DATABASE_URL="postgresql://postgres:password@localhost:5432/momento"
export MONGODB_URI="mongodb://localhost:27017/momento"  
export REDIS_URL="redis://localhost:6379"

# Service URLs
export API_BASE_URL="http://localhost:3001"
export NODE_ENV="development"

echo "✅ Environment variables set! Run: source setup-keys.sh"
```

---

## 📋 VALIDATION CHECKLIST

After setting up your keys, verify they work:

- [ ] Circle API: Test wallet creation
- [ ] Veriff API: Test session creation  
- [ ] Solana: Check devnet balance
- [ ] JWT: Services can generate tokens
- [ ] Database: Services can connect

Run the validation script: `npm run validate-env`

