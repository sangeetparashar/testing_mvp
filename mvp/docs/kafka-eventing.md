# Momento App - Kafka Eventing Architecture

## Overview
This document outlines the event-driven architecture using Apache Kafka (AWS MSK) for reliable cross-domain communication between PostgreSQL (relational data) and MongoDB (social data), implementing the outbox pattern for consistency.

## 1. Kafka Cluster Architecture

### AWS MSK Configuration
```yaml
# Terraform MSK cluster configuration
resource "aws_msk_cluster" "momento" {
  cluster_name           = "momento-kafka-cluster"
  kafka_version         = "3.4.0"
  number_of_broker_nodes = 3

  broker_node_group_info {
    instance_type   = "kafka.t3.small"
    client_subnets  = var.private_subnet_ids
    security_groups = [aws_security_group.kafka.id]
    storage_info {
      ebs_storage_info {
        volume_size = 100
      }
    }
  }

  encryption_info {
    encryption_in_transit {
      client_broker = "TLS"
      in_cluster    = true
    }
  }

  configuration_info {
    arn      = aws_msk_configuration.momento.arn
    revision = aws_msk_configuration.momento.latest_revision
  }

  tags = {
    Environment = "production"
    Project     = "momento"
  }
}
```

### Topics Structure
```bash
# Core business events
momento.user.created
momento.user.kyc.approved
momento.user.kyc.rejected
momento.wallet.connected
momento.token.created
momento.token.presale.started
momento.token.presale.completed
momento.trade.completed
momento.trade.failed

# Social events
momento.post.created
momento.post.updated
momento.post.deleted
momento.story.created
momento.story.viewed
momento.comment.created
momento.like.created
momento.follow.created

# Cross-domain events
momento.trade.social.update
momento.creator.feed.update
momento.notification.sent
momento.analytics.event
```

## 2. Outbox Pattern Implementation

### PostgreSQL Outbox Table
```sql
-- Outbox table for reliable event publishing
CREATE TABLE outbox_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    aggregate_type VARCHAR(100) NOT NULL, -- 'user', 'token', 'trade', 'post'
    aggregate_id UUID NOT NULL,
    event_type VARCHAR(100) NOT NULL, -- 'created', 'updated', 'completed'
    event_data JSONB NOT NULL,
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'published', 'failed'
    retry_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    published_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT
);

-- Indexes for efficient processing
CREATE INDEX idx_outbox_events_status ON outbox_events(status);
CREATE INDEX idx_outbox_events_created_at ON outbox_events(created_at);
CREATE INDEX idx_outbox_events_aggregate ON outbox_events(aggregate_type, aggregate_id);
```

### Outbox Processor Service
```typescript
// Outbox processor for reliable event publishing
class OutboxProcessor {
  private kafkaProducer: KafkaProducer;
  private postgresClient: Pool;

  constructor() {
    this.kafkaProducer = new KafkaProducer({
      clientId: 'outbox-processor',
      brokers: process.env.KAFKA_BROKERS.split(','),
      ssl: true,
      sasl: {
        mechanism: 'plain',
        username: process.env.KAFKA_USERNAME,
        password: process.env.KAFKA_PASSWORD,
      },
    });
    this.postgresClient = new Pool(process.env.DATABASE_URL);
  }

  async processOutboxEvents() {
    const events = await this.postgresClient.query(`
      SELECT * FROM outbox_events 
      WHERE status = 'pending' 
      ORDER BY created_at ASC 
      LIMIT 100
    `);

    for (const event of events.rows) {
      try {
        await this.publishEvent(event);
        await this.markEventAsPublished(event.id);
      } catch (error) {
        await this.handleEventError(event.id, error);
      }
    }
  }

  private async publishEvent(event: OutboxEvent) {
    const topic = `momento.${event.aggregate_type}.${event.event_type}`;
    const message = {
      id: event.id,
      aggregateId: event.aggregate_id,
      eventType: event.event_type,
      data: event.event_data,
      timestamp: event.created_at,
      version: '1.0'
    };

    await this.kafkaProducer.send({
      topic,
      messages: [{ value: JSON.stringify(message) }],
    });
  }

  private async markEventAsPublished(eventId: string) {
    await this.postgresClient.query(`
      UPDATE outbox_events 
      SET status = 'published', published_at = NOW() 
      WHERE id = $1
    `, [eventId]);
  }

  private async handleEventError(eventId: string, error: Error) {
    await this.postgresClient.query(`
      UPDATE outbox_events 
      SET status = 'failed', 
          retry_count = retry_count + 1,
          error_message = $1 
      WHERE id = $2
    `, [error.message, eventId]);
  }
}
```

## 3. Event Schema & Serialization

### Event Schema Definition
```typescript
// Base event interface
interface BaseEvent {
  id: string;
  aggregateId: string;
  eventType: string;
  data: any;
  timestamp: string;
  version: string;
}

// User events
interface UserCreatedEvent extends BaseEvent {
  eventType: 'user.created';
  data: {
    userId: string;
    email: string;
    oauthProvider?: string;
    createdAt: string;
  };
}

interface UserKycApprovedEvent extends BaseEvent {
  eventType: 'user.kyc.approved';
  data: {
    userId: string;
    kycStatus: 'approved';
    approvedAt: string;
  };
}

// Token events
interface TokenCreatedEvent extends BaseEvent {
  eventType: 'token.created';
  data: {
    tokenId: string;
    symbol: string;
    name: string;
    mintAddress: string;
    creatorId: string;
    supply: number;
    createdAt: string;
  };
}

interface TokenPresaleCompletedEvent extends BaseEvent {
  eventType: 'token.presale.completed';
  data: {
    tokenId: string;
    symbol: string;
    totalRaised: number;
    participants: number;
    completedAt: string;
  };
}

// Trade events
interface TradeCompletedEvent extends BaseEvent {
  eventType: 'trade.completed';
  data: {
    tradeId: string;
    userId: string;
    tokenId: string;
    symbol: string;
    amount: number;
    price: number;
    total: number;
    fee: number;
    txHash: string;
    completedAt: string;
  };
}

// Social events
interface PostCreatedEvent extends BaseEvent {
  eventType: 'post.created';
  data: {
    postId: string;
    creatorId: string;
    type: 'image' | 'video';
    mediaUrl: string;
    caption: string;
    createdAt: string;
  };
}

interface StoryCreatedEvent extends BaseEvent {
  eventType: 'story.created';
  data: {
    storyId: string;
    creatorId: string;
    mediaUrl: string;
    caption: string;
    duration: number;
    expiresAt: string;
    createdAt: string;
  };
}
```

## 4. Event Handlers & Consumers

### Cross-Domain Event Handlers
```typescript
// Trade completion triggers social update
class TradeCompletedHandler {
  async handle(event: TradeCompletedEvent) {
    // Update PostgreSQL transaction
    await this.postgresClient.query(`
      INSERT INTO transactions (id, user_id, token_id, amount, price, total, fee, tx_hash, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'confirmed')
    `, [
      event.data.tradeId,
      event.data.userId,
      event.data.tokenId,
      event.data.amount,
      event.data.price,
      event.data.total,
      event.data.fee,
      event.data.txHash
    ]);

    // Create social activity in MongoDB
    await this.mongodb.collection('activity_feeds').insertOne({
      userId: event.data.userId,
      activityType: 'trade',
      actorId: event.data.userId,
      metadata: {
        tokenSymbol: event.data.symbol,
        amount: event.data.amount,
        price: event.data.price,
        total: event.data.total
      },
      createdAt: new Date(event.data.completedAt)
    });

    // Trigger notification
    await this.notificationService.sendTradeNotification(event.data);
  }
}

// Post creation triggers feed updates
class PostCreatedHandler {
  async handle(event: PostCreatedEvent) {
    // Create post in MongoDB
    await this.mongodb.collection('posts').insertOne({
      _id: new ObjectId(event.data.postId),
      creatorId: event.data.creatorId,
      type: event.data.type,
      mediaUrl: event.data.mediaUrl,
      caption: event.data.caption,
      status: 'active',
      createdAt: new Date(event.data.createdAt),
      updatedAt: new Date(event.data.createdAt)
    });

    // Update activity feeds for followers
    const followers = await this.getFollowers(event.data.creatorId);
    const feedUpdates = followers.map(followerId => ({
      userId: followerId,
      activityType: 'post',
      actorId: event.data.creatorId,
      targetId: new ObjectId(event.data.postId),
      createdAt: new Date(event.data.createdAt)
    }));

    if (feedUpdates.length > 0) {
      await this.mongodb.collection('activity_feeds').insertMany(feedUpdates);
    }

    // Trigger analytics
    await this.analyticsService.trackPostCreated(event.data);
  }
}

// KYC approval enables trading
class UserKycApprovedHandler {
  async handle(event: UserKycApprovedEvent) {
    // Update user KYC status in PostgreSQL
    await this.postgresClient.query(`
      UPDATE users 
      SET kyc_status = 'approved', updated_at = NOW() 
      WHERE id = $1
    `, [event.data.userId]);

    // Enable trading features
    await this.tradingService.enableTrading(event.data.userId);

    // Send welcome notification
    await this.notificationService.sendKycApprovedNotification(event.data.userId);
  }
}
```

### Event Consumer Service
```typescript
// Kafka consumer for processing events
class EventConsumer {
  private kafkaConsumer: KafkaConsumer;
  private handlers: Map<string, EventHandler>;

  constructor() {
    this.kafkaConsumer = new KafkaConsumer({
      clientId: 'event-consumer',
      groupId: 'momento-event-processors',
      brokers: process.env.KAFKA_BROKERS.split(','),
      ssl: true,
      sasl: {
        mechanism: 'plain',
        username: process.env.KAFKA_USERNAME,
        password: process.env.KAFKA_PASSWORD,
      },
    });

    this.handlers = new Map();
    this.registerHandlers();
  }

  private registerHandlers() {
    this.handlers.set('trade.completed', new TradeCompletedHandler());
    this.handlers.set('post.created', new PostCreatedHandler());
    this.handlers.set('user.kyc.approved', new UserKycApprovedHandler());
    this.handlers.set('story.created', new StoryCreatedHandler());
    this.handlers.set('token.presale.completed', new TokenPresaleCompletedHandler());
  }

  async startConsuming() {
    await this.kafkaConsumer.connect();
    await this.kafkaConsumer.subscribe({
      topics: ['momento.trade.completed', 'momento.post.created', 'momento.user.kyc.approved'],
      fromBeginning: false
    });

    await this.kafkaConsumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        try {
          const event = JSON.parse(message.value.toString());
          const handler = this.handlers.get(event.eventType);
          
          if (handler) {
            await handler.handle(event);
          }
        } catch (error) {
          console.error('Error processing event:', error);
          // Dead letter queue handling
          await this.handleDeadLetter(message, error);
        }
      },
    });
  }

  private async handleDeadLetter(message: KafkaMessage, error: Error) {
    // Send to dead letter queue for manual review
    await this.deadLetterQueue.send({
      topic: 'momento.dead-letter',
      messages: [{
        value: JSON.stringify({
          originalMessage: message,
          error: error.message,
          timestamp: new Date().toISOString()
        })
      }]
    });
  }
}
```

## 5. Event Sourcing & CQRS

### Event Store Implementation
```typescript
// Event store for audit and replay
class EventStore {
  private postgresClient: Pool;

  constructor() {
    this.postgresClient = new Pool(process.env.DATABASE_URL);
  }

  async storeEvent(event: BaseEvent) {
    await this.postgresClient.query(`
      INSERT INTO event_store (id, aggregate_type, aggregate_id, event_type, event_data, version, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `, [
      event.id,
      event.aggregateType,
      event.aggregateId,
      event.eventType,
      JSON.stringify(event.data),
      event.version,
      event.timestamp
    ]);
  }

  async getEvents(aggregateId: string, aggregateType: string) {
    const result = await this.postgresClient.query(`
      SELECT * FROM event_store 
      WHERE aggregate_id = $1 AND aggregate_type = $2
      ORDER BY version ASC
    `, [aggregateId, aggregateType]);

    return result.rows.map(row => ({
      id: row.id,
      aggregateId: row.aggregate_id,
      eventType: row.event_type,
      data: JSON.parse(row.event_data),
      version: row.version,
      timestamp: row.created_at
    }));
  }
}

// Event store table
CREATE TABLE event_store (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    aggregate_type VARCHAR(100) NOT NULL,
    aggregate_id UUID NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    event_data JSONB NOT NULL,
    version INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_event_store_aggregate ON event_store(aggregate_type, aggregate_id);
CREATE INDEX idx_event_store_version ON event_store(aggregate_id, version);
```

## 6. Monitoring & Observability

### Kafka Metrics
```typescript
// Kafka monitoring
const kafkaMetrics = {
  messageCount: new Counter('kafka_messages_total', 'Total messages processed'),
  messageLatency: new Histogram('kafka_message_latency_ms', 'Message processing latency'),
  errorCount: new Counter('kafka_errors_total', 'Total processing errors'),
  consumerLag: new Gauge('kafka_consumer_lag', 'Consumer lag by topic'),
};

// Monitor consumer lag
const monitorConsumerLag = async () => {
  const admin = new KafkaAdmin({ brokers: process.env.KAFKA_BROKERS.split(',') });
  const consumerGroups = await admin.listGroups();
  
  for (const group of consumerGroups) {
    const offsets = await admin.fetchOffsets(group.groupId);
    const lag = offsets.reduce((total, offset) => total + offset.lag, 0);
    kafkaMetrics.consumerLag.set({ groupId: group.groupId }, lag);
  }
};
```

### Event Processing Monitoring
```typescript
// Event processing health checks
class EventProcessingHealth {
  async checkHealth() {
    const checks = {
      outboxProcessor: await this.checkOutboxProcessor(),
      eventConsumers: await this.checkEventConsumers(),
      kafkaConnectivity: await this.checkKafkaConnectivity(),
      deadLetterQueue: await this.checkDeadLetterQueue(),
    };

    return {
      status: Object.values(checks).every(check => check.status === 'healthy') ? 'healthy' : 'unhealthy',
      checks
    };
  }

  private async checkOutboxProcessor() {
    const pendingEvents = await this.postgresClient.query(`
      SELECT COUNT(*) as count FROM outbox_events WHERE status = 'pending'
    `);
    
    return {
      status: pendingEvents.rows[0].count < 1000 ? 'healthy' : 'warning',
      pendingEvents: pendingEvents.rows[0].count
    };
  }
}
```

## 7. Disaster Recovery & Backup

### Event Replay Capability
```typescript
// Event replay for disaster recovery
class EventReplay {
  async replayEvents(fromTimestamp: string, toTimestamp: string) {
    const events = await this.postgresClient.query(`
      SELECT * FROM event_store 
      WHERE created_at BETWEEN $1 AND $2
      ORDER BY created_at ASC
    `, [fromTimestamp, toTimestamp]);

    for (const event of events.rows) {
      try {
        const handler = this.handlers.get(event.event_type);
        if (handler) {
          await handler.handle(event);
        }
      } catch (error) {
        console.error(`Error replaying event ${event.id}:`, error);
      }
    }
  }
}
```

### Backup Strategy
```yaml
# Kafka backup configuration
backup:
  retention: 7 days
  frequency: hourly
  storage: S3
  encryption: enabled
  
# Event store backup
event_store_backup:
  retention: 30 days
  frequency: daily
  storage: S3
  compression: enabled
```

This Kafka eventing architecture ensures reliable, scalable, and observable cross-domain communication while maintaining data consistency between PostgreSQL and MongoDB through the outbox pattern. 