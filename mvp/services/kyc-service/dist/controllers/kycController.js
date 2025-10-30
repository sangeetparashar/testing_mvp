"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KYCController = void 0;
class KYCController {
    async startKYC(_req, res) {
        res.status(201).json({
            success: true,
            data: {
                sessionId: 'dummy-session-id',
                verificationUrl: 'https://veriff.me/session/dummy-session-id',
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                status: 'approved'
            }
        });
    }
    async handleWebhook(_req, res) {
        res.status(200).json({ success: true });
    }
    async getKYCStatus(req, res) {
        res.status(200).json({
            success: true,
            data: {
                sessionId: req.params['sessionId'] || 'dummy-session-id',
                status: 'approved',
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                createdAt: new Date(Date.now() - 60 * 1000)
            }
        });
    }
    async getKYCResult(req, res) {
        res.status(200).json({
            success: true,
            data: {
                sessionId: req.params['sessionId'] || 'dummy-session-id',
                status: 'approved',
                result: { approved: true },
                userData: {
                    firstName: 'John',
                    lastName: 'Doe',
                    dateOfBirth: '1990-01-01',
                    nationality: 'US',
                    documentType: 'passport'
                },
                createdAt: new Date(Date.now() - 60 * 1000),
                updatedAt: new Date()
            }
        });
    }
}
exports.KYCController = KYCController;
//# sourceMappingURL=kycController.js.map