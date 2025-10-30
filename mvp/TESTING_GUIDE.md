# 🧪 Momento MVP Testing Guide

## 🚀 Quick Start Testing

### 1. Test All API Connections
```bash
# Make sure you're in the mvp directory
cd mvp

# Run the comprehensive API test
./test-apis.sh
```

This will test:
- ✅ Circle API (Sandbox)
- ✅ Veriff API (Sandbox) 
- ✅ Solana Devnet Connection
- ✅ Environment Variables

### 2. Start All Services
```bash
# Load environment variables and start all services
./demo-start-all.sh
```

### 3. Test Core Functionality
```bash
# Test user registration
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "username": "testuser"
  }'

# Test user login
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## 📱 Mobile App Testing

### Build Native Apps
```bash
# iOS (requires macOS and Xcode)
npx expo run:ios

# Android (requires Android Studio)
npx expo run:android

# Or build for distribution
npx expo build:ios
npx expo build:android
```

### Test Mobile App Features
1. **User Registration/Login**
2. **KYC Onboarding** (Veriff integration)
3. **Wallet Creation** (Circle integration)
4. **Token Trading** (Solana integration)
5. **Social Features** (posts, follows)

## 🔧 Individual Service Testing

### Auth Service (Port 3001)
```bash
# Health check
curl http://localhost:3001/health

# Register user
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "user@test.com", "password": "password123", "username": "testuser"}'

# Login
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@test.com", "password": "password123"}'
```

### KYC Service (Port 3004)
```bash
# Health check
curl http://localhost:3004/health

# Start KYC session
curl -X POST http://localhost:3004/kyc/start \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"userId": "user123"}'
```

### Wallet Service (Port 3005)
```bash
# Health check
curl http://localhost:3005/health

# Create wallet
curl -X POST http://localhost:3005/wallet/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"userId": "user123"}'

# Get wallet balance
curl http://localhost:3005/wallet/WALLET_ID/balance \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Trade Service (Port 3003)
```bash
# Health check
curl http://localhost:3003/health

# Get available tokens
curl http://localhost:3003/trade/tokens \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Place trade
curl -X POST http://localhost:3003/trade/place \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "tokenId": "token123",
    "type": "buy",
    "amount": "100",
    "price": "0.50"
  }'
```

## 🧪 API Integration Testing

### Circle API Test
```bash
# Test Circle configuration
curl -X GET "https://api-sandbox.circle.com/v1/configuration" \
  -H "Authorization: Bearer YOUR_CIRCLE_API_KEY" \
  -H "Content-Type: application/json"
```

### Veriff API Test
```bash
# Test Veriff authentication
curl -X GET "https://stationapi.veriff.com/v1/sessions" \
  -H "Authorization: Basic $(echo -n 'API_KEY:SECRET_KEY' | base64)" \
  -H "Content-Type: application/json"
```

### Solana Devnet Test
```bash
# Test Solana connection
curl -X POST https://api.devnet.solana.com \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"getVersion"}'
```

## 📊 Health Check Dashboard

### All Services Health
```bash
# Check all services at once
curl http://localhost:3001/health
curl http://localhost:3004/health
curl http://localhost:3005/health
curl http://localhost:3003/health
curl http://localhost:3007/health
```

### Database Connections
```bash
# PostgreSQL
psql $DATABASE_URL -c "SELECT version();"

# MongoDB
mongosh $MONGODB_URI --eval "db.runCommand({ping: 1})"
```

## 🐛 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Find process using port
   lsof -i :3001
   # Kill process
   kill -9 PID
   ```

2. **Database Connection Failed**
   ```bash
   # Check if databases are running
   docker ps | grep postgres
   docker ps | grep mongodb
   ```

3. **API Key Issues**
   ```bash
   # Verify environment variables
   echo $CIRCLE_API_KEY_SANDBOX
   echo $VERIFF_API_KEY_SANDBOX
   echo $SOLANA_WALLET_PRIVATE_KEY
   ```

4. **Mobile Build Issues**
   ```bash
   # Clear Expo cache
   npx expo start --clear
   
   # Reset iOS build
   cd ios && rm -rf build && cd ..
   ```

### Logs and Debugging
```bash
# View service logs
tail -f logs/auth-service.log
tail -f logs/kyc-service.log
tail -f logs/wallet-service.log

# Check Docker logs
docker logs momento-auth-service
docker logs momento-kyc-service
docker logs momento-wallet-service
```

## ✅ Success Criteria

### Backend Services
- [ ] All 8 microservices start without errors
- [ ] Database connections established
- [ ] Kafka messaging working
- [ ] API endpoints responding
- [ ] JWT authentication working

### Third-Party Integrations
- [ ] Circle API responding (wallet creation)
- [ ] Veriff API responding (KYC sessions)
- [ ] Solana devnet connection working
- [ ] Smart contract interactions successful

### Mobile App
- [ ] App builds successfully for iOS/Android
- [ ] User registration/login working
- [ ] KYC flow functional
- [ ] Wallet creation working
- [ ] Token trading interface responsive

### End-to-End Testing
- [ ] User can register and complete KYC
- [ ] User can create wallet and see balance
- [ ] User can view and trade tokens
- [ ] Social features (posts, follows) working
- [ ] Real-time updates via WebSocket

## 🎯 Next Steps After Testing

1. **QA Team Setup**
   - Create test accounts
   - Document test scenarios
   - Set up monitoring

2. **Production Deployment**
   - Configure production APIs
   - Set up monitoring/alerting
   - Deploy to app stores

3. **Performance Testing**
   - Load testing with multiple users
   - Database performance optimization
   - Mobile app performance testing

---

**Need Help?** Check the logs or run `./test-apis.sh` to diagnose issues.
