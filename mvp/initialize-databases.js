#!/usr/bin/env node

/**
 * Momento MVP - Database Initialization Script
 * 
 * This script initializes both PostgreSQL and MongoDB databases
 * with the required schemas for the Momento MVP.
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

async function initializePostgreSQL() {
  logInfo('Initializing PostgreSQL database...');
  
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT || 5432,
    database: process.env.POSTGRES_DB,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    ssl: {
      rejectUnauthorized: false // For AWS RDS
    }
  });

  try {
    // Connect to PostgreSQL
    await client.connect();
    logSuccess('Connected to PostgreSQL Aurora cluster');

    // Read SQL schema file
    const schemaPath = path.join(__dirname, 'services', 'database-schemas.sql');
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`Schema file not found: ${schemaPath}`);
    }

    const sqlSchema = fs.readFileSync(schemaPath, 'utf8');
    logInfo('Loaded PostgreSQL schema from services/database-schemas.sql');

    // Execute schema
    logInfo('Creating PostgreSQL tables and indexes...');
    await client.query(sqlSchema);
    logSuccess('PostgreSQL schema created successfully!');

    // Verify tables were created
    const result = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);

    logSuccess(`Created ${result.rows.length} tables:`);
    result.rows.forEach(row => {
      log(`  - ${row.table_name}`, 'green');
    });

    await client.end();
    
  } catch (error) {
    logError(`PostgreSQL initialization failed: ${error.message}`);
    throw error;
  }
}

async function initializeMongoDB() {
  logInfo('Initializing MongoDB database...');
  
  const uri = process.env.MONGODB_URI;
  const client = new MongoClient(uri);

  try {
    // Connect to MongoDB
    await client.connect();
    logSuccess('Connected to MongoDB instance');

    const db = client.db(process.env.MONGODB_DB || 'momento');

    // Read MongoDB schema file
    const schemaPath = path.join(__dirname, 'services', 'mongodb-schemas.js');
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`Schema file not found: ${schemaPath}`);
    }

    logInfo('Creating MongoDB collections with validation...');

    // Define collections with validation schemas
    const collections = [
      {
        name: 'posts',
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: ["creatorId", "type", "mediaUrl", "status"],
            properties: {
              creatorId: { bsonType: "string", description: "UUID - References PostgreSQL creators.id" },
              type: { enum: ["image", "video", "story"], description: "Type of post content" },
              mediaUrl: { bsonType: "string", description: "URL to the media content" },
              caption: { bsonType: "string", description: "Post caption text" },
              status: { enum: ["draft", "published", "archived"], description: "Post status" },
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
              creatorId: { bsonType: "string", description: "UUID - References PostgreSQL creators.id" },
              mediaUrl: { bsonType: "string", description: "URL to the story media" },
              caption: { bsonType: "string", description: "Story caption" },
              expiresAt: { bsonType: "date", description: "24 hours from creation" },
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
              postId: { bsonType: "objectId", description: "References posts._id" },
              userId: { bsonType: "string", description: "UUID - References PostgreSQL users.id" },
              content: { bsonType: "string", description: "Comment text content" },
              parentCommentId: { bsonType: "objectId", description: "For nested replies" },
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
              postId: { bsonType: "objectId", description: "References posts._id" },
              userId: { bsonType: "string", description: "UUID - References PostgreSQL users.id" },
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
              followerId: { bsonType: "string", description: "UUID - References PostgreSQL users.id" },
              followingId: { bsonType: "string", description: "UUID - References PostgreSQL users.id" },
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
              userId: { bsonType: "string", description: "UUID - Feed owner" },
              actorId: { bsonType: "string", description: "UUID - Who performed the action" },
              action: { enum: ["like", "comment", "follow", "post", "story"], description: "Type of activity" },
              targetType: { enum: ["post", "story", "comment", "user"], description: "Target of the action" },
              targetId: { bsonType: "string", description: "ID of the target" },
              metadata: { bsonType: "object", description: "Additional activity data" },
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
        logSuccess(`Created collection: ${collection.name}`);
      } catch (error) {
        if (error.message.includes('already exists')) {
          logWarning(`Collection ${collection.name} already exists, skipping...`);
        } else {
          throw error;
        }
      }
    }

    // Create indexes for better performance
    logInfo('Creating MongoDB indexes...');
    
    // Posts indexes
    await db.collection('posts').createIndex({ creatorId: 1, createdAt: -1 });
    await db.collection('posts').createIndex({ status: 1, createdAt: -1 });
    await db.collection('posts').createIndex({ tags: 1 });
    
    // Stories indexes
    await db.collection('stories').createIndex({ creatorId: 1, createdAt: -1 });
    await db.collection('stories').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    
    // Comments indexes
    await db.collection('comments').createIndex({ postId: 1, createdAt: -1 });
    await db.collection('comments').createIndex({ userId: 1, createdAt: -1 });
    await db.collection('comments').createIndex({ parentCommentId: 1 });
    
    // Likes indexes
    await db.collection('likes').createIndex({ postId: 1, userId: 1 }, { unique: true });
    await db.collection('likes').createIndex({ userId: 1, createdAt: -1 });
    
    // Follows indexes
    await db.collection('follows').createIndex({ followerId: 1, followingId: 1 }, { unique: true });
    await db.collection('follows').createIndex({ followingId: 1, createdAt: -1 });
    
    // Activity feeds indexes
    await db.collection('activity_feeds').createIndex({ userId: 1, createdAt: -1 });
    await db.collection('activity_feeds').createIndex({ actorId: 1, createdAt: -1 });

    logSuccess('MongoDB indexes created successfully!');

    // List all collections
    const collectionsList = await db.listCollections().toArray();
    logSuccess(`MongoDB initialization complete! Created ${collectionsList.length} collections:`);
    collectionsList.forEach(col => {
      log(`  - ${col.name}`, 'green');
    });

    await client.close();
    
  } catch (error) {
    logError(`MongoDB initialization failed: ${error.message}`);
    throw error;
  }
}

async function testConnections() {
  logInfo('Testing database connections...');
  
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
    logSuccess(`PostgreSQL connected: ${result.rows[0].version.split(',')[0]}`);
    await pgClient.end();
  } catch (error) {
    logError(`PostgreSQL connection test failed: ${error.message}`);
  }

  // Test MongoDB
  const mongoClient = new MongoClient(process.env.MONGODB_URI);
  try {
    await mongoClient.connect();
    const admin = mongoClient.db().admin();
    const info = await admin.serverStatus();
    logSuccess(`MongoDB connected: version ${info.version}`);
    await mongoClient.close();
  } catch (error) {
    logError(`MongoDB connection test failed: ${error.message}`);
  }
}

async function main() {
  log('\n🗄️ Momento MVP - Database Initialization', 'bold');
  log('==========================================\n', 'bold');

  // Check required environment variables
  const requiredEnvVars = [
    'POSTGRES_HOST', 'POSTGRES_USER', 'POSTGRES_PASSWORD', 'POSTGRES_DB',
    'MONGODB_URI'
  ];

  const missingVars = requiredEnvVars.filter(envVar => !process.env[envVar]);
  if (missingVars.length > 0) {
    logError(`Missing required environment variables: ${missingVars.join(', ')}`);
    logError('Please run: source setup-aws-env.sh');
    process.exit(1);
  }

  try {
    // Test connections first
    await testConnections();
    
    // Initialize PostgreSQL
    await initializePostgreSQL();
    
    // Initialize MongoDB
    await initializeMongoDB();
    
    log('\n🎉 Database initialization completed successfully!', 'bold');
    log('======================================================\n', 'bold');
    
    logInfo('Next steps:');
    log('1. Add your API keys: edit setup-keys.sh');
    log('2. Source API keys: source setup-keys.sh');
    log('3. Install dependencies: ./install-dependencies.sh');
    log('4. Start services: ./demo-start-all.sh');
    log('5. Test everything: node test-all-services.js\n');
    
  } catch (error) {
    log('\n❌ Database initialization failed!', 'bold');
    logError(`Error: ${error.message}`);
    process.exit(1);
  }
}

// Handle uncaught errors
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

