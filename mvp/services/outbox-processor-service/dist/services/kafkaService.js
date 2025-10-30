"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KafkaService = void 0;
const kafkajs_1 = require("kafkajs");
const logger_1 = require("../utils/logger");
class KafkaService {
    constructor() {
        this.kafka = new kafkajs_1.Kafka({
            clientId: 'outbox-processor',
            brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
            ssl: process.env.KAFKA_SSL === 'true',
            sasl: process.env.KAFKA_SASL === 'true' ? {
                mechanism: 'plain',
                username: process.env.KAFKA_USERNAME || '',
                password: process.env.KAFKA_PASSWORD || ''
            } : undefined,
        });
        this.producer = this.kafka.producer({
            allowAutoTopicCreation: true,
            transactionTimeout: 30000,
        });
    }
    async connect() {
        try {
            await this.producer.connect();
            logger_1.logger.info('Connected to Kafka producer');
        }
        catch (error) {
            logger_1.logger.error('Failed to connect to Kafka:', error);
            throw error;
        }
    }
    async disconnect() {
        try {
            await this.producer.disconnect();
            logger_1.logger.info('Disconnected from Kafka producer');
        }
        catch (error) {
            logger_1.logger.error('Error disconnecting from Kafka:', error);
        }
    }
    async publishEvent(event) {
        try {
            const message = {
                key: event.key,
                value: JSON.stringify(event.value),
                timestamp: Date.now().toString(),
                headers: {
                    'event-type': event.value.event_type,
                    'aggregate-type': event.value.aggregate_type,
                    'event-id': event.value.event_id,
                }
            };
            await this.producer.send({
                topic: event.topic,
                messages: [message],
            });
            logger_1.logger.info(`Published event to topic ${event.topic}: ${event.value.event_type}`);
        }
        catch (error) {
            logger_1.logger.error(`Failed to publish event to topic ${event.topic}:`, error);
            throw error;
        }
    }
    async publishBatch(events) {
        try {
            for (const event of events) {
                await this.publishEvent(event);
            }
            logger_1.logger.info(`Published batch of ${events.length} events`);
        }
        catch (error) {
            logger_1.logger.error('Failed to publish batch of events:', error);
            throw error;
        }
    }
    async healthCheck() {
        try {
            // Try to get metadata to check if Kafka is reachable
            const admin = this.kafka.admin();
            await admin.connect();
            await admin.listTopics();
            await admin.disconnect();
            return true;
        }
        catch (error) {
            logger_1.logger.error('Kafka health check failed:', error);
            return false;
        }
    }
}
exports.KafkaService = KafkaService;
//# sourceMappingURL=kafkaService.js.map