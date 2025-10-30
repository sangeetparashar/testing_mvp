import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { OutboxProcessor } from './services/outboxProcessor';
import { DatabaseService } from './services/databaseService';
import { KafkaService } from './services/kafkaService';
import { logger } from './utils/logger';
import { config } from './config';

const app = express();
const PORT = process.env.PORT || 3008;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', service: 'outbox-processor' });
});

// Metrics endpoint
app.get('/metrics', (req, res) => {
  res.status(200).json({
    processedEvents: outboxProcessor.getProcessedCount(),
    failedEvents: outboxProcessor.getFailedCount(),
    lastProcessedAt: outboxProcessor.getLastProcessedAt()
  });
});

// Initialize services
const databaseService = new DatabaseService();
const kafkaService = new KafkaService();
const outboxProcessor = new OutboxProcessor(databaseService, kafkaService);

// Start the outbox processor
outboxProcessor.start();

// Start the server
app.listen(PORT, () => {
  logger.info(`Outbox Processor Service running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  await outboxProcessor.stop();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully');
  await outboxProcessor.stop();
  process.exit(0);
}); 