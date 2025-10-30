# Outbox Processor Service

A reliable event publishing service that implements the Outbox Pattern to ensure event delivery to Kafka even when the primary database transaction succeeds but Kafka publishing fails.

## Purpose

This service polls the `outbox_events` table in PostgreSQL and publishes events to Kafka topics, ensuring reliable event-driven communication between microservices.

## Features

- **Reliable Event Publishing**: Uses the Outbox Pattern to guarantee event delivery
- **Batch Processing**: Processes multiple events efficiently
- **Error Handling**: Marks failed events and provides retry mechanisms
- **Monitoring**: Health checks and metrics endpoints
- **Graceful Shutdown**: Proper cleanup on service termination

## Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────┐
│   Microservice  │───▶│  outbox_events   │───▶│   Kafka     │
│   (User/Trade)  │    │   (PostgreSQL)   │    │   Topics    │
└─────────────────┘    └──────────────────┘    └─────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │ Outbox Processor│
                       │    Service      │
                       └─────────────────┘
```

## Environment Variables

```bash
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=momento
DB_USER=postgres
DB_PASSWORD=your_password

# Kafka
KAFKA_BROKERS=localhost:9092
KAFKA_SSL=false
KAFKA_SASL=false
KAFKA_USERNAME=
KAFKA_PASSWORD=

# Outbox Configuration
OUTBOX_POLL_INTERVAL=5000
OUTBOX_BATCH_SIZE=100
OUTBOX_CLEANUP_DAYS=30

# Server
PORT=3008
NODE_ENV=development
LOG_LEVEL=info
```

## API Endpoints

- `GET /health` - Health check
- `GET /metrics` - Service metrics (processed/failed events)

## Running the Service

### Development
```bash
npm install
npm run dev
```

### Production
```bash
npm install
npm run build
npm start
```

### Docker
```bash
docker build -t outbox-processor .
docker run -p 3008:3008 outbox-processor
```

## Event Format

Events are published to Kafka with the following structure:

```json
{
  "event_id": "uuid",
  "aggregate_type": "user",
  "aggregate_id": "user-uuid",
  "event_type": "created",
  "event_data": {
    "email": "user@example.com",
    "kyc_status": "pending"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Topics

Events are published to topics following the pattern: `{aggregate_type}.{event_type}`

Examples:
- `user.created`
- `token.launched`
- `transaction.completed`
- `kyc.approved` 