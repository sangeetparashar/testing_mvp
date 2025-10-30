"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
class InMemoryDatabase {
    constructor() {
        this.users = new Map();
        this.refreshTokens = new Map();
        this.passwordResetTokens = new Map();
    }
    async createUser(userData) {
        const id = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const user = {
            id,
            email: userData.email,
            handle: userData.handle,
            displayName: userData.displayName,
            status: 'active',
            passwordHash: userData.password,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        this.users.set(id, user);
        return user;
    }
    async findUserByEmail(email) {
        for (const user of this.users.values()) {
            if (user.email === email) {
                return user;
            }
        }
        return null;
    }
    async findUserById(id) {
        return this.users.get(id) || null;
    }
    async updateUser(id, updates) {
        const user = this.users.get(id);
        if (!user)
            return null;
        const updatedUser = { ...user, ...updates, updatedAt: new Date() };
        this.users.set(id, updatedUser);
        return updatedUser;
    }
    async saveRefreshToken(userId, token) {
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7); // 7 days
        this.refreshTokens.set(userId, {
            user_id: userId,
            token,
            expires_at: expiresAt
        });
    }
    async findRefreshToken(token) {
        for (const refreshToken of this.refreshTokens.values()) {
            if (refreshToken.token === token) {
                return refreshToken;
            }
        }
        return null;
    }
    async revokeRefreshToken(token) {
        for (const [userId, refreshToken] of this.refreshTokens.entries()) {
            if (refreshToken.token === token) {
                this.refreshTokens.delete(userId);
                break;
            }
        }
    }
    async revokeAllRefreshTokens(userId) {
        this.refreshTokens.delete(userId);
    }
    async updateUserProfile(userId, displayName, bio, avatarUrl) {
        const user = this.users.get(userId);
        if (user) {
            this.users.set(userId, {
                ...user,
                displayName,
                updatedAt: new Date()
            });
        }
    }
    async updateUserPassword(userId, passwordHash) {
        const user = this.users.get(userId);
        if (user) {
            this.users.set(userId, {
                ...user,
                passwordHash,
                updatedAt: new Date()
            });
        }
    }
    async savePasswordResetToken(userId, token, expiresAt) {
        this.passwordResetTokens.set(token, {
            user_id: userId,
            token,
            expires_at: expiresAt,
            used: false
        });
    }
    async findPasswordResetToken(token) {
        return this.passwordResetTokens.get(token) || null;
    }
    async resetPassword(userId, passwordHash) {
        const user = this.users.get(userId);
        if (user) {
            this.users.set(userId, {
                ...user,
                passwordHash,
                updatedAt: new Date()
            });
        }
    }
    async markPasswordResetTokenAsUsed(token) {
        const resetToken = this.passwordResetTokens.get(token);
        if (resetToken) {
            resetToken.used = true;
            this.passwordResetTokens.set(token, resetToken);
        }
    }
}
exports.db = new InMemoryDatabase();
