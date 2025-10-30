"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.optionalAuth = exports.requireKYC = exports.requireActiveUser = exports.authenticateJWT = void 0;
const authenticateJWT = async (req, res, next) => {
    // Stub implementation - always pass through
    req.user = {
        id: 'stub-user-id',
        email: 'stub@example.com',
        handle: 'stubuser',
        displayName: 'Stub User',
        status: 'active'
    };
    next();
};
exports.authenticateJWT = authenticateJWT;
const requireActiveUser = (req, res, next) => {
    next();
};
exports.requireActiveUser = requireActiveUser;
const requireKYC = (req, res, next) => {
    next();
};
exports.requireKYC = requireKYC;
const optionalAuth = async (req, res, next) => {
    next();
};
exports.optionalAuth = optionalAuth;
