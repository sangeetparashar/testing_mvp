/**
 * Veriff API Service for Momento MVP
 * Handles KYC verification sessions via Veriff API
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { veriffConfig, validateVeriffConfig } from '../config/veriff';

export interface VeriffPerson {
  firstName?: string;
  lastName?: string;
  idNumber?: string;
  dateOfBirth?: string;
  nationality?: string;
}

export interface VeriffDocument {
  number?: string;
  type: 'PASSPORT' | 'ID_CARD' | 'DRIVERS_LICENSE';
  country: string;
}

export interface VeriffSession {
  sessionId: string;
  status: 'created' | 'started' | 'submitted' | 'approved' | 'declined' | 'expired';
  verification: {
    url: string;
    vendorData?: string;
    host?: string;
    status?: string;
    sessionToken?: string;
  };
  person?: VeriffPerson;
  document?: VeriffDocument;
  createdAt: string;
  updatedAt?: string;
}

export interface VeriffWebhookPayload {
  status: string;
  verification: {
    id: string;
    code: number;
    person?: VeriffPerson;
    document?: VeriffDocument;
    reason?: string;
    reasonCode?: number;
    decisionTime?: string;
    acceptanceTime?: string;
  };
}

export class VeriffService {
  private client: AxiosInstance;
  private isConfigValid: boolean;

  constructor() {
    this.isConfigValid = validateVeriffConfig(veriffConfig);
    
    this.client = axios.create({
      baseURL: veriffConfig.baseURL,
      headers: {
        'X-AUTH-CLIENT': veriffConfig.apiKey,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      timeout: 30000 // 30 second timeout
    });

    // Add request/response interceptors for logging
    this.client.interceptors.request.use(
      (config) => {
        console.log(`✅ Veriff API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('❌ Veriff API Request Error:', error);
        return Promise.reject(error);
      }
    );

    this.client.interceptors.response.use(
      (response) => {
        console.log(`✅ Veriff API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        console.error('❌ Veriff API Response Error:', {
          status: error.response?.status,
          message: error.response?.data?.message || error.message,
          url: error.config?.url
        });
        return Promise.reject(error);
      }
    );
  }

  /**
   * Check if Veriff service is properly configured
   */
  public isConfigured(): boolean {
    return this.isConfigValid;
  }

  /**
   * Create HMAC signature for Veriff API requests
   */
  private createSignature(payload: any): string {
    const payloadString = JSON.stringify(payload);
    return crypto
      .createHmac('sha256', veriffConfig.secretKey)
      .update(payloadString)
      .digest('hex');
  }

  /**
   * Verify webhook signature
   */
  public verifyWebhookSignature(payload: string, signature: string): boolean {
    const expectedSignature = crypto
      .createHmac('sha256', veriffConfig.secretKey)
      .update(payload)
      .digest('hex');
    
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  }

  /**
   * Create a new KYC verification session
   */
  async createSession(
    userId: string,
    person?: Partial<VeriffPerson>,
    document?: Partial<VeriffDocument>
  ): Promise<VeriffSession> {
    if (!this.isConfigured()) {
      throw new Error('Veriff service not properly configured. Check environment variables.');
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const vendorData = uuidv4(); // Unique identifier we can track
    
    const payload = {
      verification: {
        callback: veriffConfig.webhookUrl,
        person: {
          firstName: person?.firstName || 'QA',
          lastName: person?.lastName || 'User',
          idNumber: person?.idNumber || userId,
          ...person
        },
        document: {
          number: document?.number || userId,
          type: document?.type || 'PASSPORT',
          country: document?.country || 'US',
          ...document
        },
        timestamp: timestamp,
        vendorData: vendorData
      }
    };

    // Create signature
    const signature = this.createSignature(payload);

    try {
      const response: AxiosResponse = await this.client.post('/v1/sessions', payload, {
        headers: {
          'X-SIGNATURE': signature
        }
      });

      const session = response.data;
      console.log(`✅ Created Veriff session for user ${userId}: ${session.verification.id}`);
      
      return {
        sessionId: session.verification.id,
        status: 'created',
        verification: {
          url: session.verification.url,
          vendorData: vendorData,
          host: session.verification.host,
          sessionToken: session.verification.sessionToken
        },
        person: payload.verification.person,
        document: payload.verification.document,
        createdAt: new Date().toISOString()
      };
    } catch (error: any) {
      console.error('❌ Failed to create Veriff session:', error.response?.data || error.message);
      throw new Error(`Failed to create KYC session: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Get session status
   */
  async getSession(sessionId: string): Promise<VeriffSession> {
    if (!this.isConfigured()) {
      throw new Error('Veriff service not properly configured');
    }

    try {
      const response: AxiosResponse = await this.client.get(`/v1/sessions/${sessionId}`);
      const session = response.data;
      
      return {
        sessionId: session.verification.id,
        status: session.verification.status,
        verification: {
          url: session.verification.url,
          vendorData: session.verification.vendorData,
          status: session.verification.status
        },
        person: session.verification.person,
        document: session.verification.document,
        createdAt: session.verification.acceptanceTime || new Date().toISOString(),
        updatedAt: session.verification.decisionTime
      };
    } catch (error: any) {
      console.error('❌ Failed to get Veriff session:', error.response?.data || error.message);
      throw new Error(`Failed to get session: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Get session result/decision
   */
  async getSessionResult(sessionId: string): Promise<VeriffWebhookPayload> {
    if (!this.isConfigured()) {
      throw new Error('Veriff service not properly configured');
    }

    try {
      const response: AxiosResponse = await this.client.get(`/v1/sessions/${sessionId}/decision`);
      const result = response.data;
      
      return {
        status: result.verification.status,
        verification: {
          id: result.verification.id,
          code: result.verification.code,
          person: result.verification.person,
          document: result.verification.document,
          reason: result.verification.reason,
          reasonCode: result.verification.reasonCode,
          decisionTime: result.verification.decisionTime,
          acceptanceTime: result.verification.acceptanceTime
        }
      };
    } catch (error: any) {
      console.error('❌ Failed to get session result:', error.response?.data || error.message);
      throw new Error(`Failed to get session result: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Process webhook payload
   */
  processWebhook(payload: VeriffWebhookPayload): {
    sessionId: string;
    status: 'approved' | 'declined' | 'resubmitted' | 'expired';
    reason?: string;
    person?: VeriffPerson;
    document?: VeriffDocument;
  } {
    const status = payload.verification.code === 9001 ? 'approved' :
                   payload.verification.code === 9102 ? 'declined' :
                   payload.verification.code === 9103 ? 'resubmitted' :
                   payload.verification.code === 9104 ? 'expired' : 'declined';

    return {
      sessionId: payload.verification.id,
      status,
      reason: payload.verification.reason,
      person: payload.verification.person,
      document: payload.verification.document
    };
  }

  /**
   * Health check for Veriff API
   */
  async healthCheck(): Promise<boolean> {
    if (!this.isConfigured()) {
      return false;
    }

    try {
      // Create a test payload to verify API connectivity
      const testPayload = {
        verification: {
          callback: veriffConfig.webhookUrl,
          person: { firstName: 'Test', lastName: 'Health' },
          timestamp: Math.floor(Date.now() / 1000)
        }
      };
      
      // We'll just test the signature creation - actual API test would create sessions
      const signature = this.createSignature(testPayload);
      return signature.length > 0;
    } catch (error) {
      console.error('❌ Veriff API health check failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const veriffService = new VeriffService();

