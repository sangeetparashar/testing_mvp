#!/usr/bin/env node

/**
 * Test All APIs - Momento MVP
 * Tests Circle, Veriff, and Solana API connections
 */

const axios = require('axios');
const { Connection, PublicKey, Keypair } = require('@solana/web3.js');

// Load environment variables
require('dotenv').config();

console.log('🧪 Testing All API Connections...\n');

// Test Circle API
async function testCircleAPI() {
  console.log('🔵 Testing Circle API...');
  
  try {
    // Test with a simpler endpoint first
    const response = await axios.get('https://api-sandbox.circle.com/v1/configuration', {
      headers: {
        'Authorization': `Bearer ${process.env.CIRCLE_API_KEY_SANDBOX}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
    
    console.log('✅ Circle API: Connected successfully');
    console.log(`   Response: ${response.status} ${response.statusText}`);
    return true;
  } catch (error) {
    console.log('❌ Circle API: Failed to connect');
    console.log(`   Error: ${error.response?.data?.message || error.message}`);
    console.log(`   Status: ${error.response?.status}`);
    return false;
  }
}

// Test Veriff API
async function testVeriffAPI() {
  console.log('\n🟡 Testing Veriff API...');
  
  try {
    // Test with a simpler endpoint - just verify authentication
    const response = await axios.get('https://stationapi.veriff.com/v1/configuration', {
      headers: {
        'Authorization': `Basic ${Buffer.from(process.env.VERIFF_API_KEY_SANDBOX + ':' + process.env.VERIFF_SECRET_KEY_SANDBOX).toString('base64')}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
    
    console.log('✅ Veriff API: Connected successfully');
    console.log(`   Response: ${response.status} ${response.statusText}`);
    return true;
  } catch (error) {
    console.log('❌ Veriff API: Failed to connect');
    console.log(`   Error: ${error.response?.data?.message || error.message}`);
    console.log(`   Status: ${error.response?.status}`);
    return false;
  }
}

// Test Solana Connection
async function testSolanaAPI() {
  console.log('\n🟣 Testing Solana Devnet...');
  
  try {
    const connection = new Connection(process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com');
    
    // Test connection
    const version = await connection.getVersion();
    console.log('✅ Solana Devnet: Connected successfully');
    console.log(`   Version: ${version['solana-core']}`);
    
    // Test wallet keypair
    if (process.env.SOLANA_WALLET_PRIVATE_KEY) {
      try {
        const privateKeyBytes = Buffer.from(process.env.SOLANA_WALLET_PRIVATE_KEY, 'base64');
        const keypair = Keypair.fromSecretKey(privateKeyBytes);
        console.log(`   Wallet Public Key: ${keypair.publicKey.toString()}`);
        
        // Get balance
        const balance = await connection.getBalance(keypair.publicKey);
        console.log(`   Balance: ${balance / 1000000000} SOL`);
        
        return true;
      } catch (walletError) {
        console.log('❌ Solana Wallet: Invalid private key format');
        console.log(`   Error: ${walletError.message}`);
        return false;
      }
    } else {
      console.log('❌ Solana Wallet: No private key configured');
      return false;
    }
  } catch (error) {
    console.log('❌ Solana Devnet: Failed to connect');
    console.log(`   Error: ${error.message}`);
    return false;
  }
}

// Test Environment Variables
function testEnvironmentVariables() {
  console.log('\n🔧 Testing Environment Variables...');
  
  const requiredVars = [
    'CIRCLE_API_KEY_SANDBOX',
    'VERIFF_API_KEY_SANDBOX', 
    'VERIFF_SECRET_KEY_SANDBOX',
    'SOLANA_WALLET_PRIVATE_KEY'
  ];
  
  let allPresent = true;
  
  requiredVars.forEach(varName => {
    if (process.env[varName] && process.env[varName] !== '') {
      console.log(`✅ ${varName}: Configured`);
    } else {
      console.log(`❌ ${varName}: Missing or empty`);
      allPresent = false;
    }
  });
  
  return allPresent;
}

// Main test function
async function runAllTests() {
  console.log('🚀 Starting API Tests for Momento MVP\n');
  
  const envTest = testEnvironmentVariables();
  
  if (!envTest) {
    console.log('\n❌ Environment variables not properly configured. Please check setup-keys.sh');
    process.exit(1);
  }
  
  const results = await Promise.all([
    testCircleAPI(),
    testVeriffAPI(), 
    testSolanaAPI()
  ]);
  
  const successCount = results.filter(result => result).length;
  const totalTests = results.length;
  
  console.log('\n' + '='.repeat(50));
  console.log(`📊 Test Results: ${successCount}/${totalTests} APIs working`);
  
  if (successCount === totalTests) {
    console.log('🎉 All APIs are working! Ready to start services.');
    console.log('\nNext steps:');
    console.log('1. Run: source setup-keys.sh');
    console.log('2. Run: ./demo-start-all.sh');
    console.log('3. Test endpoints with curl commands');
  } else {
    console.log('⚠️  Some APIs failed. Please check the errors above.');
    console.log('\nTroubleshooting:');
    console.log('- Verify API keys are correct');
    console.log('- Check network connectivity');
    console.log('- Ensure sandbox environments are accessible');
  }
  
  console.log('='.repeat(50));
}

// Run tests
runAllTests().catch(console.error);
