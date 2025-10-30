import { DatabaseService } from './databaseService';
import { KafkaService } from './kafkaService';
import { logger } from '../utils/logger';

export interface OutboxEvent {
  id: string;
  aggregate_type: string;
  aggregate_id: string;
  event_type: string;
  event_data: any;
  status: string;
  created_at: Date;
  processed_at?: Date;
}

export class OutboxProcessor {
  private databaseService: DatabaseService;
  private kafkaService: KafkaService;
  private isRunning: boolean = false;
  private pollInterval: number = 5000; // 5 seconds
  private processedCount: number = 0;
  private failedCount: number = 0;
  private lastProcessedAt?: Date;

  constructor(databaseService: DatabaseService, kafkaService: KafkaService) {
    this.databaseService = databaseService;
    this.kafkaService = kafkaService;
  }

  async start(): Promise<void> {
    if (this.isRunning) {
      logger.warn('Outbox processor is already running');
      return;
    }

    this.isRunning = true;
    logger.info('Starting outbox processor');

    // Start polling for events
    this.pollEvents();
  }

  async stop(): Promise<void> {
    this.isRunning = false;
    logger.info('Stopping outbox processor');
  }

  private async pollEvents(): Promise<void> {
    while (this.isRunning) {
      try {
        await this.processPendingEvents();
        await this.sleep(this.pollInterval);
      } catch (error) {
        logger.error('Error polling events:', error);
        await this.sleep(this.pollInterval);
      }
    }
  }

  private async processPendingEvents(): Promise<void> {
    const events = await this.databaseService.getPendingEvents();
    
    for (const event of events) {
      try {
        await this.processEvent(event);
        this.processedCount++;
        this.lastProcessedAt = new Date();
      } catch (error) {
        logger.error(`Failed to process event ${event.id}:`, error);
        await this.databaseService.markEventAsFailed(event.id, error instanceof Error ? error.message : 'Unknown error');
        this.failedCount++;
      }
    }
  }

  private async processEvent(event: OutboxEvent): Promise<void> {
    logger.info(`Processing event ${event.id}: ${event.event_type}`);

    // Publish to Kafka
    await this.kafkaService.publishEvent({
      topic: `${event.aggregate_type}.${event.event_type}`,
      key: event.aggregate_id,
      value: {
        event_id: event.id,
        aggregate_type: event.aggregate_type,
        aggregate_id: event.aggregate_id,
        event_type: event.event_type,
        event_data: event.event_data,
        timestamp: event.created_at.toISOString()
      }
    });

    // Mark as processed
    await this.databaseService.markEventAsProcessed(event.id);
    
    logger.info(`Successfully processed event ${event.id}`);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Metrics methods
  getProcessedCount(): number {
    return this.processedCount;
  }

  getFailedCount(): number {
    return this.failedCount;
  }

  getLastProcessedAt(): Date | undefined {
    return this.lastProcessedAt;
  }
} 