"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
exports.config = {
    database: {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        database: process.env.DB_NAME || 'momento',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD,
    },
    kafka: {
        brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
        ssl: process.env.KAFKA_SSL === 'true',
        sasl: process.env.KAFKA_SASL === 'true',
        username: process.env.KAFKA_USERNAME,
        password: process.env.KAFKA_PASSWORD,
    },
    outbox: {
        pollInterval: parseInt(process.env.OUTBOX_POLL_INTERVAL || '5000'),
        batchSize: parseInt(process.env.OUTBOX_BATCH_SIZE || '100'),
        cleanupDays: parseInt(process.env.OUTBOX_CLEANUP_DAYS || '30'),
    },
    server: {
        port: parseInt(process.env.PORT || '3008'),
    },
};
//# sourceMappingURL=index.js.map