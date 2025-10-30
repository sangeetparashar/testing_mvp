# 🌤️ Momento MVP - CloudShell Database Initialization

This package initializes your PostgreSQL and MongoDB databases from within AWS CloudShell, which has private network access to all your AWS resources.

## 🚀 Quick Start (5 minutes)

### Step 1: Upload to CloudShell
1. **Open AWS CloudShell** in your AWS Console (us-east-1 region)
2. **Upload this entire folder** by dragging it into CloudShell
3. **Extract** if needed: `unzip cloudshell-db-init.zip` (if you uploaded as zip)

### Step 2: Initialize
```bash
# Navigate to the folder
cd cloudshell-db-init

# Set up environment
source setup-cloudshell-env.sh

# Install dependencies
npm install

# Test connections (optional)
npm test

# Initialize databases
npm run init
```

## 📁 Package Contents

- `init-databases.js` - Main initialization script
- `test-connections.js` - Connection testing utility
- `setup-cloudshell-env.sh` - Environment configuration
- `database-schemas.sql` - PostgreSQL schema
- `mongodb-schemas.js` - MongoDB schema reference
- `package.json` - Node.js dependencies

## 🔗 What Gets Created

### PostgreSQL (Aurora)
- ✅ **11 Tables**: users, wallets, creators, tokens, presale_tiers, transactions, kyc_records, favorites, audit_logs, outbox_events
- ✅ **Indexes**: Optimized for performance
- ✅ **Foreign Keys**: Referential integrity
- ✅ **UUID Support**: For distributed systems

### MongoDB (EC2)
- ✅ **6 Collections**: posts, stories, comments, likes, follows, activity_feeds
- ✅ **Schema Validation**: Data integrity rules
- ✅ **Indexes**: Query optimization
- ✅ **TTL Indexes**: Auto-expiring stories (24h)

## 🛡️ Security Features

- ✅ **Private Network Access**: CloudShell runs inside AWS VPC
- ✅ **No External Exposure**: Databases remain in private subnets
- ✅ **Authenticated Connections**: Uses your AWS credentials
- ✅ **SSL/TLS**: Encrypted connections to databases

## 🧪 Testing Commands

```bash
# Test database connections
npm test

# Check PostgreSQL tables
npm run init | grep "Created.*tables"

# Verify MongoDB collections
npm run init | grep "Collections created"
```

## 🔧 Environment Variables

The `setup-cloudshell-env.sh` script sets:

```bash
# PostgreSQL
POSTGRES_HOST=momento-postgresql.cluster-cyj26awwote7.us-east-1.rds.amazonaws.com
POSTGRES_USER=momento_admin
POSTGRES_DB=momento

# MongoDB  
MONGODB_HOST=10.0.1.174  # Private IP accessible from CloudShell
MONGODB_USER=momento_app
MONGODB_DB=momento

# Redis (for reference)
REDIS_HOST=momento-redis.fyjnif.ng.0001.use1.cache.amazonaws.com
```

## ✅ Success Indicators

When successful, you'll see:
```
✅ PostgreSQL: Created 11 tables
✅ MongoDB: Collections created: 6
🎉 Database Initialization Completed Successfully!
```

## 🐛 Troubleshooting

### Connection Timeouts
- Ensure you're in **us-east-1** region in CloudShell
- Check that your AWS infrastructure is deployed

### Permission Errors
- Verify your AWS user has RDS and EC2 permissions
- Try refreshing CloudShell session

### Module Errors
- Run `npm install` again
- Clear npm cache: `npm cache clean --force`

## 📋 Next Steps

After successful initialization:

1. **Return to your local environment**
2. **Add API keys**: Edit and source `setup-keys.sh`
3. **Install dependencies**: Run `./install-dependencies.sh`
4. **Start services**: Run `./demo-start-all.sh`
5. **Test everything**: Run `node test-all-services.js`

## 🌟 Why CloudShell?

- ✅ **Fast**: No infrastructure changes needed
- ✅ **Secure**: No temporary external access
- ✅ **Simple**: Just upload and run
- ✅ **Reliable**: Built-in AWS network access

---

## 📞 Support

If you encounter issues:
1. Check the logs for specific error messages
2. Verify environment variables: `env | grep -E "(POSTGRES|MONGODB)"`
3. Test connections separately: `npm test`

**Time to complete**: ~5 minutes ⚡

**Next phase**: Mobile app QA testing with real data 📱

