/**
 * Circle API Service for Momento MVP
 * Handles wallet creation, transfers, and balance checking via Circle API
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { circleConfig, validateCircleConfig } from '../config/circle';

export interface CircleWallet {
  walletId: string;
  blockchain: string;
  addresses: string[];
  description: string;
  createDate: string;
  updateDate: string;
}

export interface CircleBalance {
  available: Array<{
    currency: string;
    amount: string;
  }>;
  unsettled: Array<{
    currency: string;
    amount: string;
  }>;
}

export interface CircleTransfer {
  id: string;
  source: {
    type: string;
    id?: string;
    address?: string;
  };
  destination: {
    type: string;
    id?: string;
    address?: string;
    chain?: string;
  };
  amount: {
    amount: string;
    currency: string;
  };
  fees: {
    amount: string;
    currency: string;
  };
  status: string;
  createDate: string;
}

export class CircleService {
  private client: AxiosInstance;
  private isConfigValid: boolean;

  constructor() {
    this.isConfigValid = validateCircleConfig(circleConfig);
    
    this.client = axios.create({
      baseURL: circleConfig.baseURL,
      headers: {
        'Authorization': `Bearer ${circleConfig.apiKey}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      timeout: 30000 // 30 second timeout
    });

    // Add request/response interceptors for logging
    this.client.interceptors.request.use(
      (config) => {
        console.log(`🔵 Circle API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('❌ Circle API Request Error:', error);
        return Promise.reject(error);
      }
    );

    this.client.interceptors.response.use(
      (response) => {
        console.log(`✅ Circle API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        console.error('❌ Circle API Response Error:', {
          status: error.response?.status,
          message: error.response?.data?.message || error.message,
          url: error.config?.url
        });
        return Promise.reject(error);
      }
    );
  }

  /**
   * Check if Circle service is properly configured
   */
  public isConfigured(): boolean {
    return this.isConfigValid;
  }

  /**
   * Create a new Circle wallet for a user
   */
  async createWallet(userId: string, description?: string): Promise<CircleWallet> {
    if (!this.isConfigured()) {
      throw new Error('Circle service not properly configured. Check environment variables.');
    }

    const idempotencyKey = uuidv4();
    const walletDescription = description || `Momento wallet for user ${userId}`;

    try {
      const response: AxiosResponse = await this.client.post('/v1/wallets', {
        idempotencyKey,
        description: walletDescription
      });

      const wallet = response.data.data;
      console.log(`✅ Created Circle wallet for user ${userId}: ${wallet.walletId}`);
      
      return {
        walletId: wallet.walletId,
        blockchain: wallet.blockchain,
        addresses: wallet.addresses,
        description: wallet.description,
        createDate: wallet.createDate,
        updateDate: wallet.updateDate
      };
    } catch (error: any) {
      console.error('❌ Failed to create Circle wallet:', error.response?.data || error.message);
      throw new Error(`Failed to create wallet: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Get wallet details by wallet ID
   */
  async getWallet(walletId: string): Promise<CircleWallet> {
    if (!this.isConfigured()) {
      throw new Error('Circle service not properly configured');
    }

    try {
      const response: AxiosResponse = await this.client.get(`/v1/wallets/${walletId}`);
      const wallet = response.data.data;
      
      return {
        walletId: wallet.walletId,
        blockchain: wallet.blockchain,
        addresses: wallet.addresses,
        description: wallet.description,
        createDate: wallet.createDate,
        updateDate: wallet.updateDate
      };
    } catch (error: any) {
      console.error('❌ Failed to get Circle wallet:', error.response?.data || error.message);
      throw new Error(`Failed to get wallet: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Get wallet balance
   */
  async getWalletBalance(walletId: string): Promise<CircleBalance> {
    if (!this.isConfigured()) {
      throw new Error('Circle service not properly configured');
    }

    try {
      const response: AxiosResponse = await this.client.get(`/v1/wallets/${walletId}`);
      const wallet = response.data.data;
      
      return {
        available: wallet.balances || [],
        unsettled: [] // Circle API doesn't provide unsettled balances in wallet endpoint
      };
    } catch (error: any) {
      console.error('❌ Failed to get wallet balance:', error.response?.data || error.message);
      throw new Error(`Failed to get balance: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Create a transfer (deposit/withdrawal)
   */
  async createTransfer(
    sourceWalletId: string,
    destinationAddress: string,
    amount: string,
    currency: string = 'USD',
    blockchain: string = 'SOL'
  ): Promise<CircleTransfer> {
    if (!this.isConfigured()) {
      throw new Error('Circle service not properly configured');
    }

    const idempotencyKey = uuidv4();

    try {
      const response: AxiosResponse = await this.client.post('/v1/transfers', {
        idempotencyKey,
        source: {
          type: 'wallet',
          id: sourceWalletId
        },
        destination: {
          type: 'blockchain',
          address: destinationAddress,
          chain: blockchain
        },
        amount: {
          amount: amount,
          currency: currency
        }
      });

      const transfer = response.data.data;
      console.log(`✅ Created Circle transfer: ${transfer.id}`);
      
      return {
        id: transfer.id,
        source: transfer.source,
        destination: transfer.destination,
        amount: transfer.amount,
        fees: transfer.fees || { amount: '0', currency: currency },
        status: transfer.status,
        createDate: transfer.createDate
      };
    } catch (error: any) {
      console.error('❌ Failed to create transfer:', error.response?.data || error.message);
      throw new Error(`Failed to create transfer: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Get transfer status
   */
  async getTransfer(transferId: string): Promise<CircleTransfer> {
    if (!this.isConfigured()) {
      throw new Error('Circle service not properly configured');
    }

    try {
      const response: AxiosResponse = await this.client.get(`/v1/transfers/${transferId}`);
      const transfer = response.data.data;
      
      return {
        id: transfer.id,
        source: transfer.source,
        destination: transfer.destination,
        amount: transfer.amount,
        fees: transfer.fees || { amount: '0', currency: transfer.amount.currency },
        status: transfer.status,
        createDate: transfer.createDate
      };
    } catch (error: any) {
      console.error('❌ Failed to get transfer:', error.response?.data || error.message);
      throw new Error(`Failed to get transfer: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * List all wallets for the account
   */
  async listWallets(): Promise<CircleWallet[]> {
    if (!this.isConfigured()) {
      throw new Error('Circle service not properly configured');
    }

    try {
      const response: AxiosResponse = await this.client.get('/v1/wallets');
      const wallets = response.data.data || [];
      
      return wallets.map((wallet: any) => ({
        walletId: wallet.walletId,
        blockchain: wallet.blockchain,
        addresses: wallet.addresses,
        description: wallet.description,
        createDate: wallet.createDate,
        updateDate: wallet.updateDate
      }));
    } catch (error: any) {
      console.error('❌ Failed to list wallets:', error.response?.data || error.message);
      throw new Error(`Failed to list wallets: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Health check for Circle API
   */
  async healthCheck(): Promise<boolean> {
    if (!this.isConfigured()) {
      return false;
    }

    try {
      // Test API connectivity by listing wallets
      await this.client.get('/v1/wallets');
      return true;
    } catch (error) {
      console.error('❌ Circle API health check failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const circleService = new CircleService();

