# Momento App - Database Architecture & Schema Design

## Overview
This document outlines the database architecture for the Momento app, implementing a polyglot persistence strategy with PostgreSQL for transactional/financial data and MongoDB for social/content data.

## 1. PostgreSQL Schema (Relational Data)

### Core Tables

#### users
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    oauth_provider VARCHAR(50) -- 'google', 'twitter', 'discord'
    oauth_id VARCHAR(255),
    kyc_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    last_login_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_oauth ON users(oauth_provider, oauth_id);
CREATE INDEX idx_users_kyc_status ON users(kyc_status);
```

#### wallets
```sql
CREATE TABLE wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    address VARCHAR(255) NOT NULL UNIQUE, -- Solana wallet address
    wallet_type VARCHAR(50) DEFAULT 'solana', -- 'solana', 'usdc'
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_wallets_user_id ON wallets(user_id);
CREATE INDEX idx_wallets_address ON wallets(address);
```

#### creators
```sql
CREATE TABLE creators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    handle VARCHAR(100) UNIQUE NOT NULL,
    display_name VARCHAR(255),
    bio TEXT,
    avatar_url VARCHAR(500),
    social_links JSONB, -- {instagram: "...", twitter: "...", etc.}
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'suspended', 'pending'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_creators_user_id ON creators(user_id);
CREATE INDEX idx_creators_handle ON creators(handle);
CREATE INDEX idx_creators_status ON creators(status);
```

#### tokens
```sql
CREATE TABLE tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
    symbol VARCHAR(20) UNIQUE NOT NULL, -- e.g., 'DEEL'
    name VARCHAR(255) NOT NULL,
    mint_address VARCHAR(255) UNIQUE NOT NULL, -- Solana mint address
    supply BIGINT NOT NULL, -- Total supply (100M for all tokens)
    decimals INTEGER DEFAULT 9,
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'paused', 'launched'
    price_usd DECIMAL(20, 8),
    market_cap_usd DECIMAL(20, 2),
    volume_24h_usd DECIMAL(20, 2),
    change_24h_percent DECIMAL(8, 4),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_tokens_creator_id ON tokens(creator_id);
CREATE INDEX idx_tokens_symbol ON tokens(symbol);
CREATE INDEX idx_tokens_mint_address ON tokens(mint_address);
CREATE INDEX idx_tokens_status ON tokens(status);
```

#### presale_tiers
```sql
CREATE TABLE presale_tiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    token_id UUID NOT NULL REFERENCES tokens(id) ON DELETE CASCADE,
    tier_number INTEGER NOT NULL,
    cap_usd DECIMAL(20, 2) NOT NULL, -- e.g., 10000, 100000, 500000, 1000000
    price_usd DECIMAL(20, 8) NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'upcoming', -- 'upcoming', 'active', 'completed'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_presale_tiers_token_id ON presale_tiers(token_id);
CREATE INDEX idx_presale_tiers_status ON presale_tiers(status);
CREATE INDEX idx_presale_tiers_time ON presale_tiers(start_time, end_time);
```

#### transactions
```sql
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_id UUID NOT NULL REFERENCES tokens(id) ON DELETE CASCADE,
    transaction_type VARCHAR(50) NOT NULL, -- 'buy', 'sell', 'swap', 'presale'
    amount DECIMAL(20, 8) NOT NULL,
    price_usd DECIMAL(20, 8),
    total_usd DECIMAL(20, 2),
    fee_usd DECIMAL(20, 2),
    tx_hash VARCHAR(255), -- Solana transaction hash
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'confirmed', 'failed'
    metadata JSONB, -- Additional transaction data
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_token_id ON transactions(token_id);
CREATE INDEX idx_transactions_type ON transactions(transaction_type);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created_at ON transactions(created_at);
CREATE INDEX idx_transactions_tx_hash ON transactions(tx_hash);
```

#### kyc_records
```sql
CREATE TABLE kyc_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    veriff_session_id VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
    result JSONB, -- Veriff response data
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_kyc_records_user_id ON kyc_records(user_id);
CREATE INDEX idx_kyc_records_session_id ON kyc_records(veriff_session_id);
CREATE INDEX idx_kyc_records_status ON kyc_records(status);
```

#### favorites
```sql
CREATE TABLE favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_id UUID NOT NULL REFERENCES tokens(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, token_id)
);

CREATE INDEX idx_favorites_user_id ON favorites(user_id);
CREATE INDEX idx_favorites_token_id ON favorites(token_id);
```

### Audit & Compliance Tables

#### audit_logs
```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL, -- 'login', 'trade', 'kyc_submit', etc.
    resource_type VARCHAR(50), -- 'user', 'token', 'transaction'
    resource_id UUID,
    metadata JSONB, -- Additional audit data
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
```

## 2. MongoDB Schema (Social/Content Data)

### Collections

#### posts
```javascript
{
  _id: ObjectId,
  creatorId: UUID, // References PostgreSQL creators.id
  type: String, // 'image', 'video', 'story'
  mediaUrl: String,
  caption: String,
  location: {
    type: String,
    coordinates: [Number, Number] // [longitude, latitude]
  },
  tags: [String],
  metadata: {
    duration: Number, // for videos
    dimensions: {
      width: Number,
      height: Number
    }
  },
  status: String, // 'active', 'archived', 'deleted'
  createdAt: Date,
  updatedAt: Date
}

// Indexes
db.posts.createIndex({ "creatorId": 1 })
db.posts.createIndex({ "createdAt": -1 })
db.posts.createIndex({ "status": 1 })
db.posts.createIndex({ "tags": 1 })
```

#### stories
```javascript
{
  _id: ObjectId,
  creatorId: UUID, // References PostgreSQL creators.id
  mediaUrl: String,
  caption: String,
  duration: Number, // seconds
  type: String, // 'image', 'video'
  expiresAt: Date, // 24 hours from creation
  views: [UUID], // Array of user IDs who viewed
  createdAt: Date
}

// Indexes
db.stories.createIndex({ "creatorId": 1 })
db.stories.createIndex({ "expiresAt": 1 })
db.stories.createIndex({ "createdAt": -1 })
```

#### comments
```javascript
{
  _id: ObjectId,
  postId: ObjectId, // References posts._id
  userId: UUID, // References PostgreSQL users.id
  content: String,
  parentCommentId: ObjectId, // For replies
  likes: [UUID], // Array of user IDs who liked
  createdAt: Date,
  updatedAt: Date
}

// Indexes
db.comments.createIndex({ "postId": 1 })
db.comments.createIndex({ "userId": 1 })
db.comments.createIndex({ "parentCommentId": 1 })
db.comments.createIndex({ "createdAt": -1 })
```

#### likes
```javascript
{
  _id: ObjectId,
  userId: UUID, // References PostgreSQL users.id
  postId: ObjectId, // References posts._id
  createdAt: Date
}

// Indexes
db.likes.createIndex({ "userId": 1 })
db.likes.createIndex({ "postId": 1 })
db.likes.createIndex({ "createdAt": -1 })
```

#### follows
```javascript
{
  _id: ObjectId,
  followerId: UUID, // References PostgreSQL users.id
  followingId: UUID, // References PostgreSQL creators.id
  createdAt: Date
}

// Indexes
db.follows.createIndex({ "followerId": 1 })
db.follows.createIndex({ "followingId": 1 })
db.follows.createIndex({ "createdAt": -1 })
```

#### activity_feeds
```javascript
{
  _id: ObjectId,
  userId: UUID, // References PostgreSQL users.id
  activityType: String, // 'post', 'story', 'trade', 'follow'
  actorId: UUID, // User/Creator who performed the action
  targetId: ObjectId, // Post, Story, or other entity
  metadata: {
    tokenSymbol: String, // For trade activities
    amount: Number,
    price: Number
  },
  createdAt: Date
}

// Indexes
db.activity_feeds.createIndex({ "userId": 1 })
db.activity_feeds.createIndex({ "createdAt": -1 })
db.activity_feeds.createIndex({ "activityType": 1 })
```

## 3. Multi-Region Replication Strategy

### PostgreSQL (Aurora Global Database)
- **Primary Region:** us-east-1 (N. Virginia)
- **Secondary Regions:** eu-west-1 (Ireland), ap-southeast-1 (Singapore)
- **Replication Lag:** < 1 second
- **Failover:** Automatic with RTO < 30 seconds
- **Backup:** Automated daily + point-in-time recovery (7 days)

### MongoDB (Self-hosted on AWS)
- **Primary Cluster:** us-east-1
- **Secondary Clusters:** eu-west-1, ap-southeast-1
- **Replication:** MongoDB replica sets with read replicas
- **Sharding:** Horizontal sharding for posts and activity_feeds collections
- **Backup:** Automated daily + continuous oplog backup

## 4. Data Consistency & Eventing

### Cross-Domain Events (Kafka Topics)
- `user.kyc.approved` → Update user status, enable trading
- `token.presale.completed` → Create social post, update feed
- `trade.completed` → Update activity feed, trigger notifications
- `post.created` → Update activity feed, trigger notifications
- `story.viewed` → Update view count, analytics

### Outbox Pattern Implementation
```sql
-- PostgreSQL outbox table
CREATE TABLE outbox_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    aggregate_type VARCHAR(100) NOT NULL,
    aggregate_id UUID NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    event_data JSONB NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_outbox_events_status ON outbox_events(status);
CREATE INDEX idx_outbox_events_created_at ON outbox_events(created_at);
```

## 5. Security & Compliance

### Encryption
- **At Rest:** AES-256 encryption for all data
- **In Transit:** TLS 1.3 for all connections
- **Secrets:** AWS Secrets Manager for all credentials

### Access Control
- **IAM Roles:** Least privilege access for all services
- **Network:** VPC with private subnets, security groups
- **Audit:** All access logged to CloudWatch

### Compliance
- **GDPR:** Data retention policies, right to deletion
- **AML:** Transaction monitoring, suspicious activity detection
- **KYC:** Secure storage, audit trails for all verification data

## 6. Performance Optimization

### PostgreSQL
- **Read Replicas:** For analytics and reporting
- **Connection Pooling:** PgBouncer for high concurrency
- **Query Optimization:** Proper indexing, query analysis

### MongoDB
- **Sharding:** By user_id for posts, by date for activity_feeds
- **Caching:** Redis for frequently accessed data
- **Indexes:** Compound indexes for common query patterns

## 7. Monitoring & Observability

### Metrics
- **Database:** Connection count, query performance, replication lag
- **Application:** API response times, error rates, throughput
- **Business:** User engagement, trading volume, social activity

### Alerts
- **High latency:** > 500ms for 95th percentile
- **Error rates:** > 1% for critical endpoints
- **Replication lag:** > 5 seconds
- **Storage:** > 80% capacity

### Logging
- **Structured logs:** JSON format for all services
- **Centralized:** CloudWatch Logs with retention policies
- **Search:** CloudWatch Logs Insights for analysis 