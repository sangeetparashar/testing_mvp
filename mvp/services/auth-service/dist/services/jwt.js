"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JWTService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key';
class JWTService {
    static generateAccessToken(user) {
        const payload = {
            userId: user.id,
            email: user.email,
            handle: user.handle
        };
        return jsonwebtoken_1.default.sign(payload, JWT_SECRET, { expiresIn: '15m' });
    }
    static generateRefreshToken(user) {
        const payload = {
            userId: user.id,
            email: user.email,
            handle: user.handle
        };
        return jsonwebtoken_1.default.sign(payload, JWT_REFRESH_SECRET, { expiresIn: '7d' });
    }
    static generateTokens(userId) {
        const payload = {
            userId,
            email: 'temp@example.com', // This will be overridden by actual user data
            handle: 'temp'
        };
        const accessToken = jsonwebtoken_1.default.sign(payload, JWT_SECRET, { expiresIn: '15m' });
        const refreshToken = jsonwebtoken_1.default.sign(payload, JWT_REFRESH_SECRET, { expiresIn: '7d' });
        return { accessToken, refreshToken };
    }
    static verifyAccessToken(token) {
        try {
            return jsonwebtoken_1.default.verify(token, JWT_SECRET);
        }
        catch (error) {
            return null;
        }
    }
    static verifyRefreshToken(token) {
        try {
            return jsonwebtoken_1.default.verify(token, JWT_REFRESH_SECRET);
        }
        catch (error) {
            return null;
        }
    }
}
exports.JWTService = JWTService;
