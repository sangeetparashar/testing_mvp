import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';

export interface KYCUserData {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  documentType: 'passport' | 'drivers_license' | 'national_id';
}

export interface KYCSession {
  id: string;
  userId: string;
  sessionId: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  userData: KYCUserData;
  result?: any;
  createdAt: Date;
  expiresAt: Date;
  updatedAt: Date;
}

export class KYCService {
  private sessions: Map<string, KYCSession> = new Map();

  /**
   * Create a new KYC session
   */
  async createKYCSession(userId: string, sessionId: string, userData: KYCUserData): Promise<KYCSession> {
    const session: KYCSession = {
      id: uuidv4(),
      userId,
      sessionId,
      status: 'pending',
      userData,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      updatedAt: new Date()
    };

    this.sessions.set(sessionId, session);
    
    logger.info('KYC session created', { sessionId, userId });
    
    return session;
  }

  /**
   * Process webhook from KYC provider
   */
  async processWebhook(sessionId: string, status: string, result: any): Promise<void> {
    const session = this.sessions.get(sessionId);
    
    if (!session) {
      throw new Error(`KYC session not found: ${sessionId}`);
    }

    // Mock approval logic - in real implementation, this would be based on Veriff response
    const mockStatus = this.getMockStatus(status);
    
    session.status = mockStatus;
    session.result = result;
    session.updatedAt = new Date();

    this.sessions.set(sessionId, session);
    
    logger.info('KYC webhook processed', { sessionId, status: mockStatus });
  }

  /**
   * Get KYC status
   */
  async getKYCStatus(sessionId: string): Promise<any> {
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

  /**
   * Get KYC result
   */
  async getKYCResult(sessionId: string): Promise<any> {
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

  /**
   * Mock status determination - simulates Veriff approval logic
   */
  private getMockStatus(originalStatus: string): 'approved' | 'rejected' | 'pending' {
    // In a real implementation, this would analyze the Veriff response
    // For now, we'll simulate 90% approval rate
    const random = Math.random();
    
    if (originalStatus === 'approved') {
      return random < 0.9 ? 'approved' : 'rejected';
    } else if (originalStatus === 'rejected') {
      return 'rejected';
    } else {
      return 'pending';
    }
  }

  /**
   * Clean up expired sessions
   */
  async cleanupExpiredSessions(): Promise<void> {
    const now = new Date();
    
    for (const [sessionId, session] of this.sessions.entries()) {
      if (session.expiresAt < now && session.status === 'pending') {
        session.status = 'expired';
        session.updatedAt = new Date();
        this.sessions.set(sessionId, session);
        
        logger.info('KYC session expired', { sessionId });
      }
    }
  }
} 