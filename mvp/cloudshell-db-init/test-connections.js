#!/usr/bin/env node

/**
 * Test database connections from CloudShell
 */

const { Client } = require('pg');
const { MongoClient } = require('mongodb');

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function testConnections() {
  log('\n🧪 Testing Database Connections from CloudShell\n', 'blue');

  // Test PostgreSQL
  try {
    const pgClient = new Client({
      host: process.env.POSTGRES_HOST,
      port: process.env.POSTGRES_PORT || 5432,
      database: process.env.POSTGRES_DB,
      user: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      ssl: { rejectUnauthorized: false }
    });

    await pgClient.connect();
    const result = await pgClient.query('SELECT version(), current_database(), current_user, inet_server_addr()');
    const row = result.rows[0];
    
    log('✅ PostgreSQL Connection Successful', 'green');
    log(`   Database: ${row.current_database}`, 'green');
    log(`   User: ${row.current_user}`, 'green');
    log(`   Server: ${row.inet_server_addr || 'localhost'}`, 'green');
    log(`   Version: ${row.version.split(',')[0]}\n`, 'green');
    
    await pgClient.end();
  } catch (error) {
    log('❌ PostgreSQL Connection Failed', 'red');
    log(`   Error: ${error.message}\n`, 'red');
  }

  // Test MongoDB
  try {
    const mongoClient = new MongoClient(process.env.MONGODB_URI);
    await mongoClient.connect();
    
    const admin = mongoClient.db().admin();
    const info = await admin.serverStatus();
    const db = mongoClient.db(process.env.MONGODB_DB);
    const collections = await db.listCollections().toArray();
    
    log('✅ MongoDB Connection Successful', 'green');
    log(`   Database: ${process.env.MONGODB_DB}`, 'green');
    log(`   Host: ${info.host}`, 'green');
    log(`   Version: ${info.version}`, 'green');
    log(`   Collections: ${collections.length}\n`, 'green');
    
    await mongoClient.close();
  } catch (error) {
    log('❌ MongoDB Connection Failed', 'red');
    log(`   Error: ${error.message}\n`, 'red');
  }

  log('🔍 Connection test completed!\n', 'blue');
}

// Run if called directly
if (require.main === module) {
  if (!process.env.POSTGRES_HOST) {
    log('⚠️  Please run: source setup-cloudshell-env.sh', 'yellow');
    process.exit(1);
  }
  testConnections();
}

module.exports = { testConnections };

