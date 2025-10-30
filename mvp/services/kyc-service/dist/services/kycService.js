"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KYCService = void 0;
const uuid_1 = require("uuid");
const logger_1 = require("../utils/logger");
class KYCService {
    constructor() {
        this.sessions = new Map();
    }
    async createKYCSession(userId, sessionId, userData) {
        const session = {
            id: (0, uuid_1.v4)(),
            userId,
            sessionId,
            status: 'pending',
            userData,
            createdAt: new Date(),
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
            updatedAt: new Date()
        };
        this.sessions.set(sessionId, session);
        logger_1.logger.info('KYC session created', { sessionId, userId });
        return session;
    }
    async processWebhook(sessionId, status, result) {
        const session = this.sessions.get(sessionId);
        if (!session) {
            throw new Error(`KYC session not found: ${sessionId}`);
        }
        const mockStatus = this.getMockStatus(status);
        session.status = mockStatus;
        session.result = result;
        session.updatedAt = new Date();
        this.sessions.set(sessionId, session);
        logger_1.logger.info('KYC webhook processed', { sessionId, status: mockStatus });
    }
    async getKYCStatus(sessionId) {
        const session = this.sessions.get(sessionId);
        if (!session) {
            throw new Error(`KYC session not found: ${sessionId}`);
        }
        return {
            sessionId,
            status: session.status,
            expiresAt: session.expiresAt,
            createdAt: session.createdAt
        };
    }
    async getKYCResult(sessionId) {
        const session = this.sessions.get(sessionId);
        if (!session) {
            throw new Error(`KYC session not found: ${sessionId}`);
        }
        if (session.status === 'pending') {
            throw new Error('KYC verification is still pending');
        }
        return {
            sessionId,
            status: session.status,
            result: session.result,
            userData: session.userData,
            createdAt: session.createdAt,
            updatedAt: session.updatedAt
        };
    }
    getMockStatus(originalStatus) {
        const random = Math.random();
        if (originalStatus === 'approved') {
            return random < 0.9 ? 'approved' : 'rejected';
        }
        else if (originalStatus === 'rejected') {
            return 'rejected';
        }
        else {
            return 'pending';
        }
    }
    async cleanupExpiredSessions() {
        const now = new Date();
        for (const [sessionId, session] of this.sessions.entries()) {
            if (session.expiresAt < now && session.status === 'pending') {
                session.status = 'expired';
                session.updatedAt = new Date();
                this.sessions.set(sessionId, session);
                logger_1.logger.info('KYC session expired', { sessionId });
            }
        }
    }
}
exports.KYCService = KYCService;
//# sourceMappingURL=kycService.js.map