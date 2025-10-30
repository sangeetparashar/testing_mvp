#!/usr/bin/env node

/**
 * Momento MVP - Database Initialization for AWS CloudShell
 * 
 * This script initializes PostgreSQL and MongoDB databases from within
 * AWS CloudShell, which has private network access to all AWS resources.
 */

const fs = require('fs');
const path = require('path');

// Database connection libraries
const { Client } = require('pg');
const { MongoClient } = require('mongodb');

// Colors for console output
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green');
}

function logError(message) {
  log(`❌ ${message}`, 'red');
}

function logWarning(message) {
  log(`⚠️  ${message}`, 'yellow');
}

function logInfo(message) {
  log(`ℹ️  ${message}`, 'blue');
}

function logHeader(message) {
  log(`\n🌤️  ${message}`, 'cyan');
  log('='.repeat(50), 'cyan');
}

async function testConnections() {
  logInfo('Testing database connections from CloudShell...');
  
  // Test PostgreSQL
  const pgClient = new Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT || 5432,
    database: process.env.POSTGRES_DB,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await pgClient.connect();
    const result = await pgClient.query('SELECT version()');
    logSuccess(`PostgreSQL: ${result.rows[0].version.split(',')[0]}`);
    await pgClient.end();
  } catch (error) {
    logError(`PostgreSQL connection failed: ${error.message}`);
    throw error;
  }

  // Test MongoDB
  const mongoClient = new MongoClient(process.env.MONGODB_URI);
  try {
    await mongoClient.connect();
    const admin = mongoClient.db().admin();
    const info = await admin.serverStatus();
    logSuccess(`MongoDB: version ${info.version} (${info.process})`);
    await mongoClient.close();
  } catch (error) {
    logError(`MongoDB connection failed: ${error.message}`);
    throw error;
  }
}

async function initializePostgreSQL() {
  logHeader('PostgreSQL Database Initialization');
  
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT || 5432,
    database: process.env.POSTGRES_DB,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    logSuccess('Connected to PostgreSQL Aurora cluster');

    // Read SQL schema file
    const schemaPath = path.join(__dirname, 'database-schemas.sql');
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`Schema file not found: ${schemaPath}`);
    }

    const sqlSchema = fs.readFileSync(schemaPath, 'utf8');
    logInfo('Loaded PostgreSQL schema from database-schemas.sql');

    // Execute schema
    logInfo('Creating PostgreSQL tables and indexes...');
    await client.query(sqlSchema);
    logSuccess('PostgreSQL schema created successfully!');

    // Verify tables were created
    const result = await client.query(`
      SELECT table_name, 
             (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
      FROM information_schema.tables t
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);

    logSuccess(`✨ Created ${result.rows.length} tables:`);
    result.rows.forEach(row => {
      log(`   📋 ${row.table_name} (${row.column_count} columns)`, 'green');
    });

    await client.end();
    
  } catch (error) {
    logError(`PostgreSQL initialization failed: ${error.message}`);
    throw error;
  }
}

async function initializeMongoDB() {
  logHeader('MongoDB Database Initialization');
  
  const uri = process.env.MONGODB_URI;
  const client = new MongoClient(uri);

  try {
    await client.connect();
    logSuccess('Connected to MongoDB instance');

    const db = client.db(process.env.MONGODB_DB || 'momento');

    logInfo('Creating MongoDB collections with validation schemas...');

    // Define collections with validation schemas
    const collections = [
      {
        name: 'posts',
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: ["creatorId", "type", "mediaUrl", "status"],
            properties: {
              creatorId: { bsonType: "string" },
              type: { enum: ["image", "video", "story"] },
              mediaUrl: { bsonType: "string" },
              caption: { bsonType: "string" },
              status: { enum: ["draft", "published", "archived"] },
              tags: { bsonType: "array", items: { bsonType: "string" } },
              createdAt: { bsonType: "date" },
              updatedAt: { bsonType: "date" }
            }
          }
        }
      },
      {
        name: 'stories',
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: ["creatorId", "mediaUrl", "expiresAt"],
            properties: {
              creatorId: { bsonType: "string" },
              mediaUrl: { bsonType: "string" },
              caption: { bsonType: "string" },
              expiresAt: { bsonType: "date" },
              createdAt: { bsonType: "date" }
            }
          }
        }
      },
      {
        name: 'comments',
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: ["postId", "userId", "content"],
            properties: {
              postId: { bsonType: "objectId" },
              userId: { bsonType: "string" },
              content: { bsonType: "string" },
              parentCommentId: { bsonType: "objectId" },
              createdAt: { bsonType: "date" },
              updatedAt: { bsonType: "date" }
            }
          }
        }
      },
      {
        name: 'likes',
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: ["postId", "userId"],
            properties: {
              postId: { bsonType: "objectId" },
              userId: { bsonType: "string" },
              createdAt: { bsonType: "date" }
            }
          }
        }
      },
      {
        name: 'follows',
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: ["followerId", "followingId"],
            properties: {
              followerId: { bsonType: "string" },
              followingId: { bsonType: "string" },
              createdAt: { bsonType: "date" }
            }
          }
        }
      },
      {
        name: 'activity_feeds',
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: ["userId", "actorId", "action", "targetType"],
            properties: {
              userId: { bsonType: "string" },
              actorId: { bsonType: "string" },
              action: { enum: ["like", "comment", "follow", "post", "story"] },
              targetType: { enum: ["post", "story", "comment", "user"] },
              targetId: { bsonType: "string" },
              metadata: { bsonType: "object" },
              createdAt: { bsonType: "date" }
            }
          }
        }
      }
    ];

    // Create collections with validation
    for (const collection of collections) {
      try {
        await db.createCollection(collection.name, { validator: collection.validator });
        logSuccess(`📚 Created collection: ${collection.name}`);
      } catch (error) {
        if (error.message.includes('already exists')) {
          logWarning(`Collection ${collection.name} already exists, skipping...`);
        } else {
          throw error;
        }
      }
    }

    // Create indexes for performance
    logInfo('Creating MongoDB indexes for optimal performance...');
    
    const indexOperations = [
      // Posts indexes
      { collection: 'posts', index: { creatorId: 1, createdAt: -1 }, name: 'creator_posts' },
      { collection: 'posts', index: { status: 1, createdAt: -1 }, name: 'status_posts' },
      { collection: 'posts', index: { tags: 1 }, name: 'tags_posts' },
      
      // Stories indexes (with TTL)
      { collection: 'stories', index: { creatorId: 1, createdAt: -1 }, name: 'creator_stories' },
      { collection: 'stories', index: { expiresAt: 1 }, options: { expireAfterSeconds: 0 }, name: 'story_ttl' },
      
      // Comments indexes
      { collection: 'comments', index: { postId: 1, createdAt: -1 }, name: 'post_comments' },
      { collection: 'comments', index: { userId: 1, createdAt: -1 }, name: 'user_comments' },
      { collection: 'comments', index: { parentCommentId: 1 }, name: 'reply_comments' },
      
      // Likes indexes (with uniqueness)
      { collection: 'likes', index: { postId: 1, userId: 1 }, options: { unique: true }, name: 'unique_likes' },
      { collection: 'likes', index: { userId: 1, createdAt: -1 }, name: 'user_likes' },
      
      // Follows indexes (with uniqueness)
      { collection: 'follows', index: { followerId: 1, followingId: 1 }, options: { unique: true }, name: 'unique_follows' },
      { collection: 'follows', index: { followingId: 1, createdAt: -1 }, name: 'followers' },
      
      // Activity feeds indexes
      { collection: 'activity_feeds', index: { userId: 1, createdAt: -1 }, name: 'user_feed' },
      { collection: 'activity_feeds', index: { actorId: 1, createdAt: -1 }, name: 'actor_activity' }
    ];

    for (const op of indexOperations) {
      try {
        await db.collection(op.collection).createIndex(op.index, op.options || {});
        logSuccess(`🔍 Created index: ${op.collection}.${op.name}`);
      } catch (error) {
        if (!error.message.includes('already exists')) {
          throw error;
        }
      }
    }

    // List all collections with document counts
    const collectionsList = await db.listCollections().toArray();
    logSuccess(`✨ MongoDB initialization complete! Collections created:`);
    
    for (const col of collectionsList) {
      try {
        const count = await db.collection(col.name).countDocuments();
        log(`   📚 ${col.name} (${count} documents)`, 'green');
      } catch (error) {
        log(`   📚 ${col.name} (count unavailable)`, 'yellow');
      }
    }

    await client.close();
    
  } catch (error) {
    logError(`MongoDB initialization failed: ${error.message}`);
    throw error;
  }
}

async function main() {
  logHeader('Momento MVP - Database Initialization (CloudShell)');

  // Check required environment variables
  const requiredEnvVars = [
    'POSTGRES_HOST', 'POSTGRES_USER', 'POSTGRES_PASSWORD', 'POSTGRES_DB',
    'MONGODB_URI', 'MONGODB_HOST', 'MONGODB_USER', 'MONGODB_PASSWORD'
  ];

  const missingVars = requiredEnvVars.filter(envVar => !process.env[envVar]);
  if (missingVars.length > 0) {
    logError(`Missing required environment variables: ${missingVars.join(', ')}`);
    logError('Please run: source setup-cloudshell-env.sh');
    process.exit(1);
  }

  logInfo('Environment variables configured ✅');
  logInfo(`PostgreSQL: ${process.env.POSTGRES_HOST}`);
  logInfo(`MongoDB: ${process.env.MONGODB_HOST}`);
  logInfo(`AWS Region: ${process.env.AWS_REGION || 'us-east-1'}`);

  try {
    // Test connections first
    await testConnections();
    
    // Initialize PostgreSQL
    await initializePostgreSQL();
    
    // Initialize MongoDB
    await initializeMongoDB();
    
    logHeader('🎉 Database Initialization Completed Successfully!');
    
    logSuccess('All databases are ready for the Momento MVP QA environment');
    logInfo('You can now start the microservices and mobile app');
    
    log('\n📋 Next Steps:', 'bold');
    log('1. Return to your local environment');
    log('2. Source API keys: source setup-keys.sh');
    log('3. Install dependencies: ./install-dependencies.sh');
    log('4. Start services: ./demo-start-all.sh');
    log('5. Test everything: node test-all-services.js\n');
    
  } catch (error) {
    logHeader('❌ Database Initialization Failed!');
    logError(`Error: ${error.message}`);
    logError('Please check the logs above and retry');
    process.exit(1);
  }
}

// Handle uncaught errors gracefully
process.on('uncaughtException', (error) => {
  logError(`Uncaught exception: ${error.message}`);
  process.exit(1);
});

process.on('unhandledRejection', (error) => {
  logError(`Unhandled rejection: ${error.message}`);
  process.exit(1);
});

// Run the initialization
if (require.main === module) {
  main();
}

module.exports = { initializePostgreSQL, initializeMongoDB, testConnections };

