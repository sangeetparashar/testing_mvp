# 🚀 Momento MVP Demo Script

## **Demo Overview**
This demo showcases the Momento social trading platform with real Solana blockchain integration, featuring user registration, wallet creation, KYC verification, social features, and live trading.

---

## **Phase 1: Infrastructure Setup**

### **1.1 Health Check**
```bash
# Test all services are running
curl http://localhost:3003/health
curl http://localhost:3001/health  # auth-service
curl http://localhost:3007/health  # social-service
```

### **1.2 Solana Devnet Connection**
```bash
# Verify Solana devnet connectivity
curl http://localhost:3003/solana/status
```
**Expected Response**: `{"success":true,"connected":true,"service":"solana-devnet"}`

---

## **Phase 2: Demo Account Creation**

### **2.1 Create Demo Users**
```bash
# Create 3 demo accounts with SOL balances
curl -X POST http://localhost:3003/demo/accounts
```
**Demo Accounts Created**:
- Demo User 1: `DVN26p5bHzLpu5Z5gb3q2k1MCqYMopsARhzLKJz1sE2y` (2 SOL)
- Demo User 2: `3UTg3weuVvzsiY7yngPn1hP8sWAtm1GA3ERWkzLUURBK` (0 SOL)
- Demo User 3: `4oGENuPHYQNvRoGDtncGwsFfBgwNarkyVYFixKjG1bcX` (0 SOL)

### **2.2 Create Demo Tokens**
```bash
# Create custom tokens for trading
curl -X POST http://localhost:3003/demo/tokens
```
**Tokens Created**:
- DEMO1: Custom token for trading
- DEMO2: Another custom token

---

## **Phase 3: User Journey Demo**

### **3.1 User Registration & Wallet Creation**
```bash
# Register new user
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@momento.com",
    "password": "demo123",
    "username": "demo_user"
  }'

# Create wallet for user
curl -X POST http://localhost:3004/api/v1/wallets/create \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "demo_user_1",
    "walletType": "solana",
    "name": "Demo Wallet"
  }'
```

### **3.2 KYC Verification**
```bash
# Submit KYC documents
curl -X POST http://localhost:3005/api/v1/kyc/submit \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "demo_user_1",
    "documentType": "passport",
    "documentNumber": "DEMO123456"
  }'

# Approve KYC
curl -X POST http://localhost:3005/api/v1/kyc/approve \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "demo_user_1",
    "documentType": "passport",
    "documentNumber": "DEMO123456"
  }'
```

---

## **Phase 4: Social Features Demo**

### **4.1 Create Social Post**
```bash
# Create a post about trading
curl -X POST http://localhost:3007/api/v1/social/posts \
  -H "Content-Type: application/json" \
  -d '{
    "creatorId": "demo_user_1",
    "content": "Just made my first SOL trade! 🚀 #Solana #Trading",
    "type": "text",
    "tokenSymbol": "SOL",
    "tokenPrice": 98.50,
    "tokenChange": 2.5
  }'
```

### **4.2 Social Interactions**
```bash
# Like the post
curl -X POST http://localhost:3007/api/v1/social/posts/{postId}/like \
  -H "Content-Type: application/json" \
  -d '{"userId": "demo_user_2"}'

# Add comment
curl -X POST http://localhost:3007/api/v1/social/posts/{postId}/comments \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "demo_user_2",
    "content": "Great trade! What's your next move?"
  }'
```

---

## **Phase 5: Trading Demo**

### **5.1 View Order Book**
```bash
# Get SOL/USD order book
curl http://localhost:3003/solana/orderbook/SOL%2FUSD
```

### **5.2 Place Buy Order**
```bash
# Demo User 1 buys SOL
curl -X POST http://localhost:3003/api/v1/trades \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "demo_user_1",
    "marketId": "SOL/USD",
    "side": "buy",
    "amount": 10,
    "price": 98.5,
    "walletAddress": "DVN26p5bHzLpu5Z5gb3q2k1MCqYMopsARhzLKJz1sE2y"
  }'
```

### **5.3 Place Sell Order**
```bash
# Demo User 2 sells SOL
curl -X POST http://localhost:3003/api/v1/trades \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "demo_user_2",
    "marketId": "SOL/USD",
    "side": "sell",
    "amount": 5,
    "price": 98.6,
    "walletAddress": "3UTg3weuVvzsiY7yngPn1hP8sWAtm1GA3ERWkzLUURBK"
  }'
```

### **5.4 DEX Trading**
```bash
# Execute DEX trade
curl -X POST http://localhost:3003/dex/trade \
  -H "Content-Type: application/json" \
  -d '{
    "fromWallet": "DVN26p5bHzLpu5Z5gb3q2k1MCqYMopsARhzLKJz1sE2y",
    "toWallet": "3UTg3weuVvzsiY7yngPn1hP8sWAtm1GA3ERWkzLUURBK",
    "tokenMint": "DEMO1_TOKEN_MINT",
    "amount": 100,
    "price": 0.50
  }'
```

---

## **Phase 6: Mobile App Demo**

### **6.1 Launch Mobile App**
1. Open React Native app
2. Navigate to "Trade Events" screen
3. Show real-time trade events
4. Demonstrate "Create Post" feature

### **6.2 Mobile Features**
- **Trade Events Screen**: Shows live trading activity
- **Create Post**: Social media integration
- **Wallet Integration**: Real Solana wallet connection
- **Real-time Updates**: Live blockchain data

---

## **Phase 7: Advanced Features**

### **7.1 Token Transfers**
```bash
# Transfer tokens between wallets
curl -X POST http://localhost:3003/solana/transfer \
  -H "Content-Type: application/json" \
  -d '{
    "fromPrivateKey": "DEMO_USER_1_PRIVATE_KEY",
    "toPublicKey": "DEMO_USER_2_PUBLIC_KEY",
    "tokenMint": "DEMO1_TOKEN_MINT",
    "amount": 50
  }'
```

### **7.2 Presale Participation**
```bash
# Participate in token presale
curl -X POST http://localhost:3006/api/v1/presale/{presaleId}/participate \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "demo_user_1",
    "amount": 100,
    "token": "DEMO1"
  }'
```

---

## **Demo Highlights**

### **✅ What's Working**
- **Real Solana Devnet Integration**: Live blockchain operations
- **Demo Account Creation**: Programmatic wallet generation
- **Social Trading**: Posts, likes, comments with trading context
- **Order Book**: Real-time market data
- **Token Creation**: Custom SPL tokens
- **DEX Trading**: Simulated decentralized exchange
- **Mobile Integration**: React Native app with blockchain features
- **Event-Driven Architecture**: Outbox pattern for reliable messaging

### **🎯 Key Features Demonstrated**
1. **User Onboarding**: Registration → Wallet → KYC → Trading
2. **Social Features**: Trading-focused social media
3. **Real Trading**: Live order placement and execution
4. **Blockchain Integration**: Actual Solana transactions
5. **Mobile Experience**: Native app with real-time data
6. **Token Economics**: Custom token creation and trading

### **📊 Demo Metrics**
- **3 Demo Users** with real Solana wallets
- **2 Custom Tokens** created for trading
- **Live Order Book** with market data
- **Real-time Events** via outbox pattern
- **Mobile App** with blockchain integration

---

## **Next Steps for Production**
1. **Custom Devnet URL**: Replace with your RPC endpoint
2. **Test Token Mints**: Add your specific token addresses
3. **DEX Integration**: Connect to real DEX protocols
4. **Security Hardening**: Add authentication and validation
5. **Monitoring**: Add Prometheus/Grafana dashboards

---

**🎉 Demo Ready!** The MVP showcases a complete social trading platform with real blockchain integration, ready for investor presentations and technical demos. 