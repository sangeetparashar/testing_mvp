"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const outboxProcessor_1 = require("./services/outboxProcessor");
const databaseService_1 = require("./services/databaseService");
const kafkaService_1 = require("./services/kafkaService");
const logger_1 = require("./utils/logger");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3008;
// Middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Rate limiting
const limiter = (0, express_rate_limit_1.default)({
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
const databaseService = new databaseService_1.DatabaseService();
const kafkaService = new kafkaService_1.KafkaService();
const outboxProcessor = new outboxProcessor_1.OutboxProcessor(databaseService, kafkaService);
// Start the outbox processor
outboxProcessor.start();
// Start the server
app.listen(PORT, () => {
    logger_1.logger.info(`Outbox Processor Service running on port ${PORT}`);
});
// Graceful shutdown
process.on('SIGTERM', async () => {
    logger_1.logger.info('SIGTERM received, shutting down gracefully');
    await outboxProcessor.stop();
    process.exit(0);
});
process.on('SIGINT', async () => {
    logger_1.logger.info('SIGINT received, shutting down gracefully');
    await outboxProcessor.stop();
    process.exit(0);
});
//# sourceMappingURL=index.js.map