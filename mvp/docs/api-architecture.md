# Momento App - API/BFF Architecture

## Overview
This document outlines the API/BFF (Backend for Frontend) layer that aggregates and normalizes data from both PostgreSQL (relational) and MongoDB (social) databases for optimal frontend consumption.

## 1. API Gateway & Service Mesh

### API Gateway (AWS API Gateway)
- **Authentication:** JWT tokens, OAuth integration
- **Rate Limiting:** Per user/IP, tiered limits
- **Versioning:** All endpoints versioned (/v1/, /v2/)
- **CORS:** Configured for mobile app domains
- **WAF:** Bot protection, DDoS mitigation

### Service Mesh (AWS App Mesh)
- **Service Discovery:** Automatic service registration
- **Load Balancing:** Round-robin, least connections
- **Circuit Breakers:** Fault tolerance for downstream services
- **Tracing:** Distributed tracing with X-Ray

## 2. Microservices Architecture

### Core Services

#### auth-service (Node.js/TypeScript)
```typescript
// Endpoints
POST /v1/auth/login
POST /v1/auth/register
POST /v1/auth/oauth/{provider}
POST /v1/auth/logout
GET /v1/auth/profile
PUT /v1/auth/profile

// Responsibilities
- User authentication (JWT, OAuth)
- Profile management
- Session handling
- Password reset
```

#### kyc-service (Node.js/TypeScript)
```typescript
// Endpoints
POST /v1/kyc/start
POST /v1/kyc/webhook
GET /v1/kyc/status
GET /v1/kyc/result

// Responsibilities
- Veriff integration
- KYC status management
- Compliance logging
- Webhook processing
```

#### wallet-service (Node.js/TypeScript)
```typescript
// Endpoints
POST /v1/wallets/connect
GET /v1/wallets/balance
GET /v1/wallets/transactions
POST /v1/wallets/transfer

// Responsibilities
- Wallet connection (WalletConnect)
- Balance tracking
- Transaction history
- Multi-wallet support
```

#### token-service (Node.js/TypeScript)
```typescript
// Endpoints
GET /v1/tokens
GET /v1/tokens/{symbol}
GET /v1/tokens/{symbol}/price
GET /v1/tokens/{symbol}/transactions
POST /v1/tokens/{symbol}/favorite

// Responsibilities
- Token metadata
- Price feeds (Chainlink)
- Market data aggregation
- Favorites management
```

#### presale-service (Rust)
```typescript
// Endpoints
GET /v1/presale/tiers
POST /v1/presale/buy
GET /v1/presale/status
GET /v1/presale/history

// Responsibilities
- Presale tier management
- Purchase processing
- On-chain integration
- Fee distribution
```

#### trade-service (Node.js/TypeScript)
```typescript
// Endpoints
POST /v1/trade/buy
POST /v1/trade/sell
POST /v1/trade/swap
GET /v1/trade/orders
GET /v1/trade/history

// Responsibilities
- Order management
- DEX integration
- Price routing
- Trade execution
```

#### social-service (Node.js/TypeScript)
```typescript
// Endpoints
GET /v1/feed
GET /v1/posts
POST /v1/posts
GET /v1/stories
POST /v1/stories
GET /v1/creators/{handle}
GET /v1/creators/{handle}/posts

// Responsibilities
- Feed aggregation
- Post management
- Story handling
- Creator profiles
```

#### analytics-service (Node.js/TypeScript)
```typescript
// Endpoints
GET /v1/analytics/portfolio
GET /v1/analytics/trading
GET /v1/analytics/social
POST /v1/analytics/event

// Responsibilities
- Portfolio tracking
- Trading analytics
- Social metrics
- Event tracking
```

## 3. BFF Layer (Backend for Frontend)

### Mobile BFF (React Native)
```typescript
// Aggregated endpoints for mobile app
GET /v1/mobile/feed
GET /v1/mobile/portfolio
GET /v1/mobile/market
GET /v1/mobile/creator/{handle}
POST /v1/mobile/trade
```

### Web BFF (Web Dashboard)
```typescript
// Aggregated endpoints for web dashboard
GET /v1/web/dashboard
GET /v1/web/analytics
GET /v1/web/admin/users
GET /v1/web/admin/tokens
```

## 4. Data Aggregation Patterns

### Cross-Database Queries
```typescript
// Example: Get creator profile with posts and token data
async function getCreatorProfile(handle: string) {
  // PostgreSQL: Get creator and token data
  const creator = await postgres.query(`
    SELECT c.*, t.* 
    FROM creators c 
    JOIN tokens t ON c.id = t.creator_id 
    WHERE c.handle = $1
  `, [handle]);

  // MongoDB: Get recent posts
  const posts = await mongodb.collection('posts')
    .find({ creatorId: creator.id })
    .sort({ createdAt: -1 })
    .limit(10)
    .toArray();

  // Aggregate and return
  return {
    ...creator,
    posts,
    stats: {
      followers: await getFollowerCount(creator.id),
      posts: await getPostCount(creator.id),
      tokenPrice: creator.price_usd
    }
  };
}
```

### Event-Driven Updates
```typescript
// Example: Trade completion triggers social update
async function handleTradeCompleted(tradeEvent: TradeEvent) {
  // Update PostgreSQL transaction
  await postgres.query(`
    INSERT INTO transactions (user_id, token_id, amount, price)
    VALUES ($1, $2, $3, $4)
  `, [tradeEvent.userId, tradeEvent.tokenId, tradeEvent.amount, tradeEvent.price]);

  // Create social activity in MongoDB
  await mongodb.collection('activity_feeds').insertOne({
    userId: tradeEvent.userId,
    activityType: 'trade',
    actorId: tradeEvent.userId,
    metadata: {
      tokenSymbol: tradeEvent.tokenSymbol,
      amount: tradeEvent.amount,
      price: tradeEvent.price
    },
    createdAt: new Date()
  });

  // Emit Kafka event for notifications
  await kafka.produce('trade.completed', tradeEvent);
}
```

## 5. Caching Strategy

### Redis Caching Layers
```typescript
// L1: Application Cache
const userCache = new Redis();
const tokenCache = new Redis();
const feedCache = new Redis();

// L2: CDN Cache (CloudFront)
// Static assets, API responses with long TTL

// L3: Database Cache
// PostgreSQL query cache, MongoDB aggregation cache
```

### Cache Invalidation
```typescript
// Example: Invalidate cache on data update
async function updateTokenPrice(symbol: string, price: number) {
  // Update PostgreSQL
  await postgres.query(`
    UPDATE tokens SET price_usd = $1 WHERE symbol = $2
  `, [price, symbol]);

  // Invalidate caches
  await tokenCache.del(`token:${symbol}`);
  await tokenCache.del('market:trending');
  await tokenCache.del('market:gainers');
}
```

## 6. API Response Formats

### Standard Response Structure
```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    pagination?: {
      page: number;
      limit: number;
      total: number;
    };
    timestamp: string;
    version: string;
  };
}
```

### Error Handling
```typescript
// Standard error codes
enum ErrorCodes {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR = 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR = 'AUTHORIZATION_ERROR',
  RESOURCE_NOT_FOUND = 'RESOURCE_NOT_FOUND',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR'
}
```

## 7. Security & Compliance

### Authentication & Authorization
```typescript
// JWT token structure
interface JwtPayload {
  userId: string;
  email: string;
  kycStatus: 'pending' | 'approved' | 'rejected';
  permissions: string[];
  iat: number;
  exp: number;
}

// Role-based access control
enum UserRoles {
  USER = 'user',
  CREATOR = 'creator',
  ADMIN = 'admin'
}
```

### Data Protection
```typescript
// PII encryption
const encryptPII = (data: string) => {
  return crypto.encrypt(data, process.env.ENCRYPTION_KEY);
};

// Audit logging
const logAuditEvent = (event: AuditEvent) => {
  await postgres.query(`
    INSERT INTO audit_logs (user_id, action, resource_type, metadata)
    VALUES ($1, $2, $3, $4)
  `, [event.userId, event.action, event.resourceType, event.metadata]);
};
```

## 8. Performance Optimization

### Database Query Optimization
```typescript
// Connection pooling
const postgresPool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Query optimization
const getOptimizedFeed = async (userId: string) => {
  // Use read replicas for heavy queries
  const posts = await postgresReplica.query(`
    SELECT p.*, c.handle, c.avatar_url
    FROM posts p
    JOIN creators c ON p.creator_id = c.id
    WHERE p.creator_id IN (
      SELECT following_id FROM follows WHERE follower_id = $1
    )
    ORDER BY p.created_at DESC
    LIMIT 20
  `, [userId]);
  
  return posts;
};
```

### API Response Optimization
```typescript
// GraphQL-like field selection
interface FeedRequest {
  fields?: string[];
  limit?: number;
  offset?: number;
  include?: {
    creator?: boolean;
    token?: boolean;
    stats?: boolean;
  };
}

// Conditional data loading
const getFeed = async (request: FeedRequest) => {
  const baseQuery = 'SELECT * FROM posts WHERE ...';
  
  if (request.include?.creator) {
    // Join with creators table
  }
  
  if (request.include?.token) {
    // Join with tokens table
  }
  
  return result;
};
```

## 9. Monitoring & Observability

### Health Checks
```typescript
// Service health endpoints
GET /v1/health
GET /v1/health/detailed
GET /v1/health/dependencies
```

### Metrics & Monitoring
```typescript
// Custom metrics
const metrics = {
  apiLatency: new Histogram('api_latency_ms', 'API response time'),
  errorRate: new Counter('api_errors_total', 'Total API errors'),
  activeUsers: new Gauge('active_users', 'Number of active users'),
  tradeVolume: new Counter('trade_volume_usd', 'Total trade volume'),
};
```

### Distributed Tracing
```typescript
// X-Ray tracing
import { captureAWS } from 'aws-xray-sdk';

const tracedQuery = captureAWS(require('aws-sdk'));
const result = await tracedQuery.query({
  TableName: 'users',
  Key: { id: userId }
}).promise();
```

## 10. Deployment & CI/CD

### Service Deployment
```yaml
# Docker Compose for local development
version: '3.8'
services:
  auth-service:
    build: ./services/auth
    ports:
      - "3001:3000"
    environment:
      - NODE_ENV=development
      - DB_HOST=postgres
      - REDIS_HOST=redis
  
  social-service:
    build: ./services/social
    ports:
      - "3002:3000"
    environment:
      - NODE_ENV=development
      - MONGODB_URI=mongodb://mongo:27017/social
```

### Kubernetes Deployment
```yaml
# EKS deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: auth-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: auth-service
  template:
    metadata:
      labels:
        app: auth-service
    spec:
      containers:
      - name: auth-service
        image: momento/auth-service:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: production
        - name: DB_HOST
          valueFrom:
            secretKeyRef:
              name: db-secrets
              key: host
```

This API/BFF architecture ensures optimal performance, security, and maintainability while providing a clean interface for the frontend to consume data from both PostgreSQL and MongoDB databases. 