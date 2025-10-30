"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OutboxProcessor = void 0;
const logger_1 = require("../utils/logger");
class OutboxProcessor {
    constructor(databaseService, kafkaService) {
        this.isRunning = false;
        this.pollInterval = 5000; // 5 seconds
        this.processedCount = 0;
        this.failedCount = 0;
        this.databaseService = databaseService;
        this.kafkaService = kafkaService;
    }
    async start() {
        if (this.isRunning) {
            logger_1.logger.warn('Outbox processor is already running');
            return;
        }
        this.isRunning = true;
        logger_1.logger.info('Starting outbox processor');
        // Start polling for events
        this.pollEvents();
    }
    async stop() {
        this.isRunning = false;
        logger_1.logger.info('Stopping outbox processor');
    }
    async pollEvents() {
        while (this.isRunning) {
            try {
                await this.processPendingEvents();
                await this.sleep(this.pollInterval);
            }
            catch (error) {
                logger_1.logger.error('Error polling events:', error);
                await this.sleep(this.pollInterval);
            }
        }
    }
    async processPendingEvents() {
        const events = await this.databaseService.getPendingEvents();
        for (const event of events) {
            try {
                await this.processEvent(event);
                this.processedCount++;
                this.lastProcessedAt = new Date();
            }
            catch (error) {
                logger_1.logger.error(`Failed to process event ${event.id}:`, error);
                await this.databaseService.markEventAsFailed(event.id, error instanceof Error ? error.message : 'Unknown error');
                this.failedCount++;
            }
        }
    }
    async processEvent(event) {
        logger_1.logger.info(`Processing event ${event.id}: ${event.event_type}`);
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
        logger_1.logger.info(`Successfully processed event ${event.id}`);
    }
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    // Metrics methods
    getProcessedCount() {
        return this.processedCount;
    }
    getFailedCount() {
        return this.failedCount;
    }
    getLastProcessedAt() {
        return this.lastProcessedAt;
    }
}
exports.OutboxProcessor = OutboxProcessor;
//# sourceMappingURL=outboxProcessor.js.map