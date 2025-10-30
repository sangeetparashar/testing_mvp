# ☁️ Cloud Deployment Guide for Mobile App Testing

## **Overview**

This guide provides multiple options to deploy the Momento mobile app to the cloud for easy testing and QA. Choose the option that best fits your needs:

## **🚀 Deployment Options**

### **Option 1: Vercel (Recommended - Fastest & Easiest)**

**Best for**: Quick deployment, easy updates, free hosting

```bash
# Deploy to Vercel
./deploy-mobile-vercel.sh
```

**Pros**:
- ✅ Free hosting
- ✅ Automatic deployments
- ✅ Global CDN
- ✅ Easy to update
- ✅ No AWS account needed
- ✅ Built-in analytics

**Cons**:
- ❌ Limited to static hosting
- ❌ No backend services included

---

### **Option 2: Expo Hosting**

**Best for**: Expo ecosystem integration, mobile-first testing

```bash
# Deploy to Expo hosting
./deploy-mobile-expo.sh
```

**Pros**:
- ✅ Native Expo integration
- ✅ QR code generation
- ✅ Mobile-optimized
- ✅ Easy sharing

**Cons**:
- ❌ Requires Expo account
- ❌ Limited customization

---

### **Option 3: AWS (Full Infrastructure)**

**Best for**: Production deployment, full control, backend services

```bash
# Deploy to AWS
./deploy-mobile-to-aws.sh
```

**Pros**:
- ✅ Full infrastructure control
- ✅ Backend services included
- ✅ Scalable
- ✅ Production-ready

**Cons**:
- ❌ Requires AWS account
- ❌ More complex setup
- ❌ Potential costs

---

## **📱 Quick Start - Vercel Deployment**

### **Step 1: Install Vercel CLI**
```bash
npm install -g vercel
```

### **Step 2: Deploy**
```bash
cd mvp
./deploy-mobile-vercel.sh
```

### **Step 3: Test**
1. Open the provided URL in your browser
2. Test all app functionality
3. Share the URL with your team
4. Test on different devices

---

## **🧪 Testing Checklist**

### **Core Features**
- [ ] App loads without errors
- [ ] Navigation between screens works
- [ ] User registration flow
- [ ] Login functionality
- [ ] KYC onboarding process
- [ ] Wallet creation
- [ ] Trading interface
- [ ] Social features
- [ ] Real-time updates

### **Cross-Platform Testing**
- [ ] Desktop browser (Chrome, Firefox, Safari)
- [ ] Mobile browser (iOS Safari, Chrome Mobile)
- [ ] Tablet browser
- [ ] Different screen sizes
- [ ] Touch interactions

### **Performance Testing**
- [ ] Page load speed
- [ ] Navigation responsiveness
- [ ] Data loading performance
- [ ] Memory usage
- [ ] Network connectivity handling

---

## **🔧 Deployment Commands**

### **Vercel Deployment**
```bash
# Deploy to Vercel
./deploy-mobile-vercel.sh

# Update after changes
cd mobile && npx expo export --platform web
cd web-build && vercel --prod

# View deployments
vercel ls
```

### **Expo Deployment**
```bash
# Deploy to Expo
./deploy-mobile-expo.sh

# Update after changes
cd mobile && npx expo publish --platform web

# View status
npx expo whoami
```

### **AWS Deployment**
```bash
# Deploy to AWS
./deploy-mobile-to-aws.sh

# Update after changes
aws s3 sync mobile/web-build/ s3://your-bucket-name/ --delete
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths '/*'
```

---

## **📊 Monitoring & Analytics**

### **Vercel Analytics**
- Built-in performance monitoring
- Real-time analytics
- Error tracking
- User behavior insights

### **Custom Analytics**
```javascript
// Add to your app for custom tracking
const trackEvent = (eventName, data) => {
  // Send to your analytics service
  console.log('Event:', eventName, data);
};
```

---

## **🔄 Continuous Deployment**

### **GitHub Actions (Vercel)**
```yaml
name: Deploy to Vercel
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install -g vercel
      - run: vercel --prod --token ${{ secrets.VERCEL_TOKEN }}
```

### **Manual Deployment**
```bash
# Build and deploy
cd mobile
npm install
npx expo export --platform web
cd web-build
vercel --prod
```

---

## **🔐 Security Considerations**

### **Environment Variables**
```bash
# Set sensitive data as environment variables
export API_KEY=your_api_key
export JWT_SECRET=your_jwt_secret
```

### **CORS Configuration**
```json
{
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        {
          "key": "Access-Control-Allow-Origin",
          "value": "https://yourdomain.com"
        }
      ]
    }
  ]
}
```

---

## **📈 Performance Optimization**

### **Build Optimization**
```bash
# Optimize build size
npx expo export --platform web --minify

# Enable compression
npx expo export --platform web --compress
```

### **Caching Strategy**
```json
{
  "headers": [
    {
      "source": "/static/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

---

## **🚨 Troubleshooting**

### **Common Issues**

**Build Failures**
```bash
# Clear cache and rebuild
rm -rf mobile/node_modules
rm -rf mobile/.expo
cd mobile && npm install
npx expo export --platform web --clear
```

**Deployment Errors**
```bash
# Check logs
vercel logs
npx expo logs

# Redeploy
vercel --prod --force
```

**Performance Issues**
```bash
# Analyze bundle
npx expo export --platform web --analyze

# Optimize images
npx expo export --platform web --optimize-images
```

---

## **📞 Support**

### **Vercel Support**
- Documentation: https://vercel.com/docs
- Community: https://github.com/vercel/vercel/discussions

### **Expo Support**
- Documentation: https://docs.expo.dev
- Community: https://forums.expo.dev

### **AWS Support**
- Documentation: https://aws.amazon.com/documentation/
- Support: https://aws.amazon.com/support/

---

## **🎯 Next Steps**

1. **Choose your deployment option** based on your needs
2. **Deploy the app** using the provided scripts
3. **Test thoroughly** using the testing checklist
4. **Share the URL** with your team for feedback
5. **Monitor performance** and user feedback
6. **Iterate and improve** based on testing results

**Ready to deploy? Choose your option and run the deployment script!** 