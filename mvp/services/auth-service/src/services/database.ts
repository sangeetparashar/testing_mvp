import { User, CreateUserRequest } from '../models/User';

interface RefreshToken {
  user_id: string;
  token: string;
  expires_at: Date;
}

interface PasswordResetToken {
  user_id: string;
  token: string;
  expires_at: Date;
  used: boolean;
}

class InMemoryDatabase {
  private users: Map<string, User> = new Map();
  private refreshTokens: Map<string, RefreshToken> = new Map();
  private passwordResetTokens: Map<string, PasswordResetToken> = new Map();

  async createUser(userData: CreateUserRequest): Promise<User> {
    const id = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const user: User = {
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

  async findUserByEmail(email: string): Promise<User | null> {
    for (const user of this.users.values()) {
      if (user.email === email) {
        return user;
      }
    }
    return null;
  }

  async findUserById(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | null> {
    const user = this.users.get(id);
    if (!user) return null;
    
    const updatedUser = { ...user, ...updates, updatedAt: new Date() };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async saveRefreshToken(userId: string, token: string): Promise<void> {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days
    
    this.refreshTokens.set(userId, {
      user_id: userId,
      token,
      expires_at: expiresAt
    });
  }

  async findRefreshToken(token: string): Promise<RefreshToken | null> {
    for (const refreshToken of this.refreshTokens.values()) {
      if (refreshToken.token === token) {
        return refreshToken;
      }
    }
    return null;
  }

  async revokeRefreshToken(token: string): Promise<void> {
    for (const [userId, refreshToken] of this.refreshTokens.entries()) {
      if (refreshToken.token === token) {
        this.refreshTokens.delete(userId);
        break;
      }
    }
  }

  async revokeAllRefreshTokens(userId: string): Promise<void> {
    this.refreshTokens.delete(userId);
  }

  async updateUserProfile(userId: string, displayName: string, bio?: string, avatarUrl?: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      this.users.set(userId, {
        ...user,
        displayName,
        updatedAt: new Date()
      });
    }
  }

  async updateUserPassword(userId: string, passwordHash: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      this.users.set(userId, {
        ...user,
        passwordHash,
        updatedAt: new Date()
      });
    }
  }

  async savePasswordResetToken(userId: string, token: string, expiresAt: Date): Promise<void> {
    this.passwordResetTokens.set(token, {
      user_id: userId,
      token,
      expires_at: expiresAt,
      used: false
    });
  }

  async findPasswordResetToken(token: string): Promise<PasswordResetToken | null> {
    return this.passwordResetTokens.get(token) || null;
  }

  async resetPassword(userId: string, passwordHash: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      this.users.set(userId, {
        ...user,
        passwordHash,
        updatedAt: new Date()
      });
    }
  }

  async markPasswordResetTokenAsUsed(token: string): Promise<void> {
    const resetToken = this.passwordResetTokens.get(token);
    if (resetToken) {
      resetToken.used = true;
      this.passwordResetTokens.set(token, resetToken);
    }
  }

  // Mock query method for outbox service compatibility
  async query(sql: string, params: any[] = []): Promise<any> {
    // For now, just log the query and return empty result
    console.log(`Mock query executed: ${sql}`, params);
    return { rows: [], rowCount: 0 };
  }
}

export const db = new InMemoryDatabase(); 