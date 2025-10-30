#!/usr/bin/env node

const https = require('https');
const http = require('http');

// Colors for console output
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

// Test configuration
const services = [
  { name: 'Auth Service', port: 3001, path: '/health' },
  { name: 'Token Service', port: 3002, path: '/health' },
  { name: 'Trade Service', port: 3003, path: '/health' },
  { name: 'KYC Service', port: 3004, path: '/health' },
  { name: 'Wallet Service', port: 3005, path: '/health' },
  { name: 'Presale Service', port: 3006, path: '/health' },
  { name: 'Social Service', port: 3007, path: '/health' },
  { name: 'Analytics Service', port: 3008, path: '/health' }
];

// Test endpoints for each service
const testEndpoints = [
  // Auth Service Tests
  { service: 'Auth', port: 3001, path: '/api/v1/auth/register', method: 'POST', data: { email: 'test@example.com', password: 'password123', name: 'Test User' } },
  { service: 'Auth', port: 3001, path: '/api/v1/auth/login', method: 'POST', data: { email: 'test@example.com', password: 'password123' } },
  
  // Token Service Tests
  { service: 'Token', port: 3002, path: '/api/v1/tokens', method: 'GET' },
  { service: 'Token', port: 3002, path: '/api/v1/tokens/ALEX', method: 'GET' },
  
  // Trade Service Tests
  { service: 'Trade', port: 3003, path: '/api/v1/trade/quote', method: 'POST', data: { fromToken: 'SOL', toToken: 'ALEX', amount: '1.0' } },
  { service: 'Trade', port: 3003, path: '/api/v1/trade/history', method: 'GET' },
  
  // KYC Service Tests
  { service: 'KYC', port: 3004, path: '/api/v1/kyc/start', method: 'POST', data: { userId: 'user123', verificationType: 'identity' } },
  { service: 'KYC', port: 3004, path: '/api/v1/kyc', method: 'GET' },
  
  // Wallet Service Tests
  { service: 'Wallet', port: 3005, path: '/api/v1/wallet/create', method: 'POST', data: { userId: 'user123', walletType: 'solana', name: 'My Wallet' } },
  { service: 'Wallet', port: 3005, path: '/api/v1/wallet/user/user123', method: 'GET' },
  
  // Presale Service Tests
  { service: 'Presale', port: 3006, path: '/api/v1/presale', method: 'GET' },
  { service: 'Presale', port: 3006, path: '/api/v1/presale/create', method: 'POST', data: { creatorId: 'creator123', tokenSymbol: 'TEST', tokenName: 'Test Token', totalSupply: '1000000', presalePrice: '0.1' } },
  
  // Social Service Tests
  { service: 'Social', port: 3007, path: '/api/v1/social/posts', method: 'GET' },
  { service: 'Social', port: 3007, path: '/api/v1/social/posts', method: 'POST', data: { creatorId: 'creator123', content: 'Test post content', type: 'text' } },
  
  // Analytics Service Tests
  { service: 'Analytics', port: 3008, path: '/api/v1/analytics/platform', method: 'GET' },
  { service: 'Analytics', port: 3008, path: '/api/v1/analytics/realtime', method: 'GET' }
];

// Function to make HTTP request
function makeRequest(port, path, method = 'GET', data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: port,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          resolve({
            status: res.statusCode,
            data: response,
            headers: res.headers
          });
        } catch (error) {
          resolve({
            status: res.statusCode,
            data: body,
            headers: res.headers
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// Function to test a service
async function testService(service) {
  console.log(`${colors.blue}Testing ${service.name}...${colors.reset}`);
  
  try {
    const response = await makeRequest(service.port, service.path);
    
    if (response.status === 200) {
      console.log(`${colors.green}✅ ${service.name} is running (${response.status})${colors.reset}`);
      return true;
    } else {
      console.log(`${colors.yellow}⚠️  ${service.name} responded with status ${response.status}${colors.reset}`);
      return false;
    }
  } catch (error) {
    console.log(`${colors.red}❌ ${service.name} failed: ${error.message}${colors.reset}`);
    return false;
  }
}

// Function to test an endpoint
async function testEndpoint(endpoint) {
  try {
    const response = await makeRequest(endpoint.port, endpoint.path, endpoint.method, endpoint.data);
    
    if (response.status >= 200 && response.status < 300) {
      console.log(`${colors.green}✅ ${endpoint.service} ${endpoint.method} ${endpoint.path} (${response.status})${colors.reset}`);
      return true;
    } else {
      console.log(`${colors.yellow}⚠️  ${endpoint.service} ${endpoint.method} ${endpoint.path} (${response.status})${colors.reset}`);
      return false;
    }
  } catch (error) {
    console.log(`${colors.red}❌ ${endpoint.service} ${endpoint.method} ${endpoint.path} failed: ${error.message}${colors.reset}`);
    return false;
  }
}

// Main test function
async function runTests() {
  console.log(`${colors.blue}🚀 Testing Momento MVP Services${colors.reset}`);
  console.log('=====================================\n');

  // Test service health checks
  console.log(`${colors.blue}Health Checks:${colors.reset}`);
  console.log('==============');
  
  let healthCheckResults = [];
  for (const service of services) {
    const result = await testService(service);
    healthCheckResults.push(result);
  }

  console.log('\n' + '='.repeat(50) + '\n');

  // Test API endpoints
  console.log(`${colors.blue}API Endpoint Tests:${colors.reset}`);
  console.log('===================');
  
  let endpointResults = [];
  for (const endpoint of testEndpoints) {
    const result = await testEndpoint(endpoint);
    endpointResults.push(result);
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log(`${colors.blue}Test Summary:${colors.reset}`);
  console.log('=============');
  
  const healthSuccess = healthCheckResults.filter(r => r).length;
  const healthTotal = healthCheckResults.length;
  const endpointSuccess = endpointResults.filter(r => r).length;
  const endpointTotal = endpointResults.length;
  
  console.log(`Health Checks: ${healthSuccess}/${healthTotal} services running`);
  console.log(`API Endpoints: ${endpointSuccess}/${endpointTotal} endpoints working`);
  
  if (healthSuccess === healthTotal && endpointSuccess === endpointTotal) {
    console.log(`\n${colors.green}🎉 All tests passed! MVP is ready for demo.${colors.reset}`);
  } else {
    console.log(`\n${colors.yellow}⚠️  Some tests failed. Check the logs above for details.${colors.reset}`);
  }

  console.log('\n' + '='.repeat(50));
  console.log(`${colors.blue}Demo URLs:${colors.reset}`);
  console.log('==========');
  console.log('Mobile App:     http://localhost:8081 (if running)');
  console.log('Web Dashboard:  http://localhost:3000 (if running)');
  console.log('API Gateway:    http://localhost:3001 (Auth Service)');
  console.log('\n' + '='.repeat(50));
}

// Run the tests
runTests().catch(console.error); 