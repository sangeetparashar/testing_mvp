# 🚀 Momento MVP Demo Guide

This guide will walk you through setting up and testing the Momento MVP demo.

## 📋 Prerequisites

- **Node.js 18+** and **npm**
- **Expo CLI** (for mobile app testing)
- **Smartphone** with Expo Go app (for mobile testing)

## 🎯 Quick Start (5 minutes)

### 1. Start the Demo Services

```bash
# Make the script executable (first time only)
chmod +x demo-start.sh

# Start all services
./demo-start.sh
```

This will start:
- 🔐 **Auth Service** (port 3001) - User authentication
- 🪙 **Token Service** (port 3002) - Token data and prices
- 📈 **Trade Service** (port 3003) - Trading functionality

### 2. Test the Services

```bash
# In a new terminal, test all services
node test-demo.js
```

### 3. Start the Mobile App

```bash
# In a new terminal
cd mobile
npm start
```

Then scan the QR code with Expo Go on your phone.

## 🧪 Demo Features

### ✅ Working Features

#### **Authentication**
- ✅ User registration with email/handle
- ✅ User login with JWT tokens
- ✅ Profile management
- ✅ Token-based authentication

#### **Token Trading**
- ✅ View available creator tokens (DEEL, CREW, MOMENT)
- ✅ Real-time token prices
- ✅ Buy/sell token functionality
- ✅ Trade history tracking
- ✅ Portfolio management

#### **Mobile App**
- ✅ Complete navigation flow
- ✅ Authentication screens
- ✅ Token listing and details
- ✅ Trading interface
- ✅ Portfolio view

### 🎮 Demo Scenarios

#### **Scenario 1: New User Onboarding**
1. Open the mobile app
2. Tap "Get Started"
3. Register with email: `demo@example.com`
4. Login and explore the app

#### **Scenario 2: Token Trading**
1. Browse available tokens
2. Select a token (e.g., DEEL)
3. Place a buy order
4. View your portfolio
5. Place a sell order

#### **Scenario 3: API Testing**
```bash
# Test registration
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","handle":"testuser","displayName":"Test User","password":"password123"}'

# Test login
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get tokens
curl http://localhost:3002/api/v1/tokens

# Place a trade
curl -X POST http://localhost:3003/api/v1/trade/buy \
  -H "Content-Type: application/json" \
  -d '{"token_symbol":"DEEL","amount":100,"user_id":"testuser"}'
```

## 🏗️ Architecture Overview

### **Services**
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Auth Service  │    │  Token Service  │    │  Trade Service  │
│   (Port 3001)   │    │   (Port 3002)   │    │   (Port 3003)   │
│                 │    │                 │    │                 │
│ • Registration  │    │ • Token List    │    │ • Buy/Sell      │
│ • Login         │    │ • Price Data    │    │ • Portfolio     │
│ • JWT Auth      │    │ • Market Data   │    │ • Trade History │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │  Mobile App     │
                    │  (React Native) │
                    │                 │
                    │ • UI/UX         │
                    │ • API Client    │
                    │ • Navigation    │
                    └─────────────────┘
```

### **Data Flow**
1. **User Registration** → Auth Service → JWT Token
2. **Token Discovery** → Token Service → Token List
3. **Trading** → Trade Service → Portfolio Update
4. **Real-time Updates** → WebSocket (future)

## 🔧 Development Setup

### **Manual Service Start**

```bash
# Auth Service
cd services/auth-service
npm install
npm run dev

# Token Service (new terminal)
cd services/token-service
npm install
npm run dev

# Trade Service (new terminal)
cd services/trade-service
npm install
npm run dev

# Mobile App (new terminal)
cd mobile
npm install
npm start
```

### **Service URLs**
- **Auth Service**: http://localhost:3001
- **Token Service**: http://localhost:3002
- **Trade Service**: http://localhost:3003
- **Mobile App**: Expo development server

### **API Endpoints**

#### **Auth Service**
```
POST /api/v1/auth/register    # Register user
POST /api/v1/auth/login       # Login user
GET  /api/v1/users/profile    # Get profile (auth required)
PUT  /api/v1/users/profile    # Update profile (auth required)
```

#### **Token Service**
```
GET /api/v1/tokens           # Get all tokens
GET /api/v1/tokens/:symbol   # Get specific token
GET /api/v1/tokens/:symbol/price  # Get token price
```

#### **Trade Service**
```
POST /api/v1/trade/buy       # Buy tokens
POST /api/v1/trade/sell      # Sell tokens
GET  /api/v1/trade/history   # Get trade history
GET  /api/v1/trade/portfolio/:user_id  # Get portfolio
```

## 🐛 Troubleshooting

### **Common Issues**

#### **Services won't start**
```bash
# Check Node.js version
node --version  # Should be 18+

# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

#### **Mobile app won't connect**
- Ensure services are running on localhost
- Check firewall settings
- Try using your computer's IP address instead of localhost

#### **Port conflicts**
```bash
# Check what's using the ports
lsof -i :3001
lsof -i :3002
lsof -i :3003

# Kill processes if needed
kill -9 <PID>
```

### **Logs**
```bash
# View service logs
tail -f services/auth-service/logs/app.log
tail -f services/token-service/logs/app.log
tail -f services/trade-service/logs/app.log
```

## 🚀 Next Steps

### **Phase 2: Production Features**
- [ ] Database integration (PostgreSQL + MongoDB)
- [ ] Smart contract deployment
- [ ] Wallet integration (WalletConnect)
- [ ] Real-time updates (WebSocket)
- [ ] Push notifications
- [ ] KYC integration

### **Phase 3: Advanced Features**
- [ ] Social features (posts, stories)
- [ ] Advanced trading (limit orders, charts)
- [ ] Analytics dashboard
- [ ] Admin panel
- [ ] Multi-language support

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review service logs
3. Test individual endpoints
4. Create an issue in the repository

---

**Happy Demo-ing! 🎉** 