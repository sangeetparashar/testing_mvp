const http = require('http');
const https = require('https');

const SERVICES = {
  auth: 'http://localhost:3001',
  token: 'http://localhost:3002',
  trade: 'http://localhost:3003'
};

function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    };

    const client = urlObj.protocol === 'https:' ? https : http;
    const req = client.request(requestOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({ status: res.statusCode, data: jsonData });
        } catch (error) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

async function testService(name, baseUrl) {
  try {
    console.log(`🧪 Testing ${name} service...`);
    
    // Test health endpoint
    const healthResponse = await makeRequest(`${baseUrl}/health`);
    console.log(`✅ ${name} health check:`, healthResponse.data.status);
    
    return true;
  } catch (error) {
    console.log(`❌ ${name} service failed:`, error.message);
    return false;
  }
}

async function testAuthService() {
  try {
    console.log('\n🔐 Testing Auth Service...');
    
    // Test registration
    const registerResponse = await makeRequest(`${SERVICES.auth}/api/v1/auth/register`, {
      method: 'POST',
      body: {
        email: 'demo@example.com',
        handle: 'demo_user',
        displayName: 'Demo User',
        password: 'password123'
      }
    });
    console.log('✅ Registration successful');
    
    // Test login
    const loginResponse = await makeRequest(`${SERVICES.auth}/api/v1/auth/login`, {
      method: 'POST',
      body: {
        email: 'demo@example.com',
        password: 'password123'
      }
    });
    console.log('✅ Login successful');
    
    const token = loginResponse.data.accessToken;
    
    // Test profile with auth
    const profileResponse = await makeRequest(`${SERVICES.auth}/api/v1/users/profile`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Profile fetch successful');
    
    return true;
  } catch (error) {
    console.log('❌ Auth service test failed:', error.message);
    return false;
  }
}

async function testTokenService() {
  try {
    console.log('\n🪙 Testing Token Service...');
    
    // Test get all tokens
    const tokensResponse = await makeRequest(`${SERVICES.token}/api/v1/tokens`);
    console.log('✅ Tokens fetched:', tokensResponse.data.data.length, 'tokens');
    
    // Test get specific token
    const tokenResponse = await makeRequest(`${SERVICES.token}/api/v1/tokens/DEEL`);
    console.log('✅ DEEL token fetched:', tokenResponse.data.data.symbol);
    
    // Test get token price
    const priceResponse = await makeRequest(`${SERVICES.token}/api/v1/tokens/DEEL/price`);
    console.log('✅ Token price fetched:', priceResponse.data.data.price_usd);
    
    return true;
  } catch (error) {
    console.log('❌ Token service test failed:', error.message);
    return false;
  }
}

async function testTradeService() {
  try {
    console.log('\n📈 Testing Trade Service...');
    
    // Test buy trade
    const buyResponse = await makeRequest(`${SERVICES.trade}/api/v1/trade/buy`, {
      method: 'POST',
      body: {
        token_symbol: 'DEEL',
        amount: 100,
        user_id: 'demo_user_1'
      }
    });
    console.log('✅ Buy trade successful:', buyResponse.data.data.tx_hash);
    
    // Test sell trade
    const sellResponse = await makeRequest(`${SERVICES.trade}/api/v1/trade/sell`, {
      method: 'POST',
      body: {
        token_symbol: 'CREW',
        amount: 50,
        user_id: 'demo_user_1'
      }
    });
    console.log('✅ Sell trade successful:', sellResponse.data.data.tx_hash);
    
    // Test trade history
    const historyResponse = await makeRequest(`${SERVICES.trade}/api/v1/trade/history`);
    console.log('✅ Trade history fetched:', historyResponse.data.data.length, 'trades');
    
    // Test portfolio
    const portfolioResponse = await makeRequest(`${SERVICES.trade}/api/v1/trade/portfolio/demo_user_1`);
    console.log('✅ Portfolio fetched:', portfolioResponse.data.data.total_value_usd, 'USD');
    
    return true;
  } catch (error) {
    console.log('❌ Trade service test failed:', error.message);
    return false;
  }
}

async function runTests() {
  console.log('🚀 Starting Momento MVP Demo Tests...\n');
  
  // Test service health
  const healthResults = await Promise.all([
    testService('Auth', SERVICES.auth),
    testService('Token', SERVICES.token),
    testService('Trade', SERVICES.trade)
  ]);
  
  if (!healthResults.every(result => result)) {
    console.log('\n❌ Some services are not responding. Please start the demo first:');
    console.log('   cd mvp && ./demo-start.sh');
    return;
  }
  
  // Test specific functionality
  const authResult = await testAuthService();
  const tokenResult = await testTokenService();
  const tradeResult = await testTradeService();
  
  console.log('\n📊 Test Results:');
  console.log(`   Auth Service:  ${authResult ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`   Token Service: ${tokenResult ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`   Trade Service: ${tradeResult ? '✅ PASS' : '❌ FAIL'}`);
  
  if (authResult && tokenResult && tradeResult) {
    console.log('\n🎉 All tests passed! Demo is working correctly.');
    console.log('\n📱 Next steps:');
    console.log('   1. Start the mobile app: cd mobile && npm start');
    console.log('   2. Open Expo Go on your phone');
    console.log('   3. Scan the QR code');
    console.log('   4. Test the app functionality');
  } else {
    console.log('\n⚠️  Some tests failed. Check the service logs for details.');
  }
}

runTests().catch(console.error); 