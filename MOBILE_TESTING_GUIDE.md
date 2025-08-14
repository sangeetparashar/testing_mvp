# 📱 Mobile App Testing Guide

## **Quick Start for Phone Testing**

### **Step 1: Install Expo Go on Your Phone**
1. **iOS**: Download "Expo Go" from the App Store
2. **Android**: Download "Expo Go" from Google Play Store

### **Step 2: Start the Development Server**
```bash
cd mvp/mobile
npm start
```

### **Step 3: Connect Your Phone**
1. **Same WiFi Network**: Make sure your phone and computer are on the same WiFi
2. **Scan QR Code**: Open Expo Go app and scan the QR code that appears in terminal
3. **Alternative**: Enter the URL manually in Expo Go

---

## **Testing User Journeys**

### **Journey 1: User Registration & Onboarding**
1. **Launch App**: Open the app on your phone
2. **Hero Screen**: See the welcome screen
3. **Sign Up**: Create a new account
4. **KYC Flow**: Go through KYC verification (demo)
5. **Wallet Creation**: Create a Solana wallet
6. **Dashboard**: Land on the main trading dashboard

### **Journey 2: Social Trading**
1. **Explore Tab**: Navigate to the social feed
2. **Create Post**: Tap the "+" button to create a trading post
3. **Add Trading Context**: Include token symbol, price, change
4. **Interact**: Like and comment on posts
5. **Trade Events**: Check the Trade Events screen for live activity

### **Journey 3: Live Trading**
1. **Market Tab**: View live market data
2. **Order Book**: Check SOL/USD order book
3. **Place Trade**: Execute a buy/sell order
4. **Wallet Integration**: See real Solana wallet balance
5. **Trade History**: View your trading activity

### **Journey 4: Mobile-Specific Features**
1. **Real-time Updates**: See live trade events
2. **Push Notifications**: Get alerts for trades (demo)
3. **Offline Mode**: Test app functionality without internet
4. **Performance**: Check app responsiveness and speed

---

## **Testing Checklist**

### **✅ Core Features**
- [ ] App launches without crashes
- [ ] Navigation between screens works
- [ ] User registration flow
- [ ] Wallet creation and connection
- [ ] Trading functionality
- [ ] Social features (posts, likes, comments)
- [ ] Real-time data updates

### **✅ UI/UX Testing**
- [ ] Responsive design on different screen sizes
- [ ] Touch interactions work properly
- [ ] Loading states and error handling
- [ ] Dark/light mode (if implemented)
- [ ] Accessibility features

### **✅ Performance Testing**
- [ ] App startup time
- [ ] Screen transition speed
- [ ] Data loading performance
- [ ] Memory usage
- [ ] Battery consumption

### **✅ Integration Testing**
- [ ] Backend API connectivity
- [ ] Solana blockchain integration
- [ ] Real-time event streaming
- [ ] Error handling and recovery

---

## **Troubleshooting**

### **Common Issues**
1. **App won't load**: Check WiFi connection and restart Expo Go
2. **QR code not working**: Try entering the URL manually
3. **API errors**: Ensure backend services are running
4. **Performance issues**: Close other apps and restart Expo Go

### **Development Commands**
```bash
# Start the mobile app
cd mvp/mobile && npm start

# Start backend services (in separate terminal)
cd mvp/services/trade-service && npm start
cd mvp/services/auth-service && npm start
cd mvp/services/social-service && npm start

# Check if services are running
curl http://localhost:3003/health
curl http://localhost:3001/health
curl http://localhost:3007/health
```

---

## **Demo Scenarios**

### **Scenario 1: Investor Demo**
1. Show the complete user journey
2. Demonstrate real blockchain integration
3. Highlight social trading features
4. Show mobile-specific advantages

### **Scenario 2: Technical Demo**
1. Walk through the architecture
2. Show real-time data flow
3. Demonstrate error handling
4. Test edge cases and performance

### **Scenario 3: User Experience Demo**
1. Focus on ease of use
2. Show intuitive navigation
3. Demonstrate social features
4. Highlight trading convenience

---

## **Feedback Collection**

### **What to Test**
- **Ease of Use**: How intuitive is the app?
- **Performance**: Is it fast and responsive?
- **Features**: What features are most/least useful?
- **Bugs**: Any crashes or unexpected behavior?
- **Suggestions**: What would improve the experience?

### **How to Report**
- Take screenshots of issues
- Note the exact steps to reproduce
- Include device model and OS version
- Describe the expected vs actual behavior

---

**🎯 Ready to Test!** Follow this guide to thoroughly test the mobile app on your phone and provide valuable feedback for the MVP. 