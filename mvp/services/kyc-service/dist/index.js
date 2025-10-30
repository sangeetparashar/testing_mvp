"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const dotenv_1 = __importDefault(require("dotenv"));
const kycController_1 = require("./controllers/kycController");
const errorHandler_1 = require("./middleware/errorHandler");
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env['PORT'] || 3002;
console.log('Starting KYC service...');
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: process.env['ALLOWED_ORIGINS']?.split(',') || ['http://localhost:3000'],
    credentials: true
}));
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
app.use((_req, _res, next) => {
    console.log(`${_req.method} ${_req.path}`);
    next();
});
app.get('/health', (_req, res) => {
    res.status(200).json({
        status: 'OK',
        service: 'kyc-service',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});
const kycController = new kycController_1.KYCController();
app.post('/api/v1/kyc/start', kycController.startKYC);
app.post('/api/v1/kyc/webhook', kycController.handleWebhook);
app.get('/api/v1/kyc/status/:sessionId', kycController.getKYCStatus);
app.get('/api/v1/kyc/result/:sessionId', kycController.getKYCResult);
app.use(errorHandler_1.errorHandler);
app.use('*', (_req, res) => {
    res.status(404).json({
        success: false,
        error: {
            code: 'RESOURCE_NOT_FOUND',
            message: 'The requested resource was not found'
        }
    });
});
console.log('About to start KYC service on port', PORT);
app.listen(PORT, () => {
    console.log(`KYC service started on port ${PORT}`);
});
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    process.exit(0);
});
process.on('SIGINT', () => {
    console.log('SIGINT received, shutting down gracefully');
    process.exit(0);
});
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception', error);
    process.exit(1);
});
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection', { reason, promise });
    process.exit(1);
});
//# sourceMappingURL=index.js.map