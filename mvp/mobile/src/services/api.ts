import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG, API_ENDPOINTS } from '../config/api';

// Create axios instances for each service
const authApi = axios.create({
  baseURL: API_CONFIG.AUTH_SERVICE,
  timeout: 15000,
});

const kycApi = axios.create({
  baseURL: API_CONFIG.KYC_SERVICE,
  timeout: 15000,
});

const walletApi = axios.create({
  baseURL: API_CONFIG.WALLET_SERVICE,
  timeout: 15000,
});

const tokenApi = axios.create({
  baseURL: API_CONFIG.TOKEN_SERVICE,
  timeout: 15000,
});

const tradeApi = axios.create({
  baseURL: API_CONFIG.TRADE_SERVICE,
  timeout: 15000,
});

const socialApi = axios.create({
  baseURL: API_CONFIG.SOCIAL_SERVICE,
  timeout: 15000,
});

// Request interceptor to add auth token
const addAuthToken = async (config: any) => {
  try {
    const token = await AsyncStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    console.error('Error adding auth token:', error);
  }
  return config;
};

// Add auth token to all APIs
authApi.interceptors.request.use(addAuthToken);
kycApi.interceptors.request.use(addAuthToken);
walletApi.interceptors.request.use(addAuthToken);
tokenApi.interceptors.request.use(addAuthToken);
tradeApi.interceptors.request.use(addAuthToken);
socialApi.interceptors.request.use(addAuthToken);

// Auth API
export const authAPI = {
  // Register new user
  register: async (userData: {
    email: string;
    handle: string;
    displayName: string;
    password: string;
  }) => {
    const response = await authApi.post('/api/v1/auth/register', userData);
    return response.data;
  },

  // Login user
  login: async (credentials: { email: string; password: string }) => {
    const response = await authApi.post('/api/v1/auth/login', credentials);
    return response.data;
  },

  // Get user profile
  getProfile: async () => {
    const response = await authApi.get('/api/v1/users/profile');
    return response.data;
  },

  // Update user profile
  updateProfile: async (profileData: {
    displayName?: string;
    bio?: string;
    avatarUrl?: string;
  }) => {
    const response = await authApi.put('/api/v1/users/profile', profileData);
    return response.data;
  },

  // Logout
  logout: async () => {
    const response = await authApi.post('/api/v1/auth/logout');
    return response.data;
  },
};

// Token API
export const tokenAPI = {
  // Get all tokens
  getTokens: async () => {
    const response = await tokenApi.get('/api/v1/tokens');
    return response.data;
  },

  // Get token by symbol
  getToken: async (symbol: string) => {
    const response = await tokenApi.get(`/api/v1/tokens/${symbol}`);
    return response.data;
  },

  // Get token price
  getTokenPrice: async (symbol: string) => {
    const response = await tokenApi.get(`/api/v1/tokens/${symbol}/price`);
    return response.data;
  },
};

// Trade API
export const tradeAPI = {
  // Buy tokens
  buyTokens: async (tradeData: {
    token_symbol: string;
    amount: number;
    user_id: string;
  }) => {
    const response = await tradeApi.post('/api/v1/trade/buy', tradeData);
    return response.data;
  },

  // Sell tokens
  sellTokens: async (tradeData: {
    token_symbol: string;
    amount: number;
    user_id: string;
  }) => {
    const response = await tradeApi.post('/api/v1/trade/sell', tradeData);
    return response.data;
  },

  // Get trade history
  getTradeHistory: async (userId?: string) => {
    const params = userId ? { user_id: userId } : {};
    const response = await tradeApi.get('/api/v1/trade/history', { params });
    return response.data;
  },

  // Get user portfolio
  getPortfolio: async (userId: string) => {
    const response = await tradeApi.get(`/api/v1/trade/portfolio/${userId}`);
    return response.data;
  },
};

// KYC API for identity verification
export const kycAPI = {
  // Start KYC verification
  startKYC: async (userId: string, person?: any, document?: any) => {
    console.log('🔍 Starting KYC verification for user:', userId);
    const response = await kycApi.post(API_ENDPOINTS.KYC.START, {
      userId,
      person,
      document
    });
    return response.data;
  },

  // Get KYC status
  getKYCStatus: async (sessionId: string) => {
    const response = await kycApi.get(`${API_ENDPOINTS.KYC.STATUS}/${sessionId}`);
    return response.data;
  },

  // Get KYC result
  getKYCResult: async (sessionId: string) => {
    const response = await kycApi.get(`${API_ENDPOINTS.KYC.RESULT}/${sessionId}`);
    return response.data;
  }
};

// Wallet API for Circle integration
export const walletAPI = {
  // Create new wallet
  createWallet: async (userId: string, walletType: string = 'solana', name?: string) => {
    console.log('💰 Creating wallet for user:', userId);
    const response = await walletApi.post(API_ENDPOINTS.WALLET.CREATE, {
      userId,
      walletType,
      name
    });
    return response.data;
  },

  // Get wallet details
  getWallet: async (walletId: string) => {
    const response = await walletApi.get(`${API_ENDPOINTS.WALLET.GET}/${walletId}`);
    return response.data;
  },

  // Get wallet balance
  getWalletBalance: async (walletId: string) => {
    const response = await walletApi.get(API_ENDPOINTS.WALLET.BALANCE.replace(':walletId', walletId));
    return response.data;
  },

  // Get user wallets
  getUserWallets: async (userId: string) => {
    const response = await walletApi.get(`${API_ENDPOINTS.WALLET.GET}/user/${userId}`);
    return response.data;
  },

  // Transfer funds
  transferFunds: async (walletId: string, toAddress: string, amount: string, currency: string = 'SOL') => {
    const response = await walletApi.post(API_ENDPOINTS.WALLET.TRANSFER.replace(':walletId', walletId), {
      toAddress,
      amount,
      currency
    });
    return response.data;
  }
};

// Enhanced Health check
export const healthAPI = {
  checkAuth: async () => {
    const response = await authApi.get('/health');
    return response.data;
  },
  checkKYC: async () => {
    const response = await kycApi.get('/health');
    return response.data;
  },
  checkWallet: async () => {
    const response = await walletApi.get('/health');
    return response.data;
  },
  checkTokens: async () => {
    const response = await tokenApi.get('/health');
    return response.data;
  },
  checkTrade: async () => {
    const response = await tradeApi.get('/health');
    return response.data;
  },
  checkSocial: async () => {
    const response = await socialApi.get('/health');
    return response.data;
  },

  // Check all services
  checkAllServices: async () => {
    const services = [
      { name: 'auth', check: () => healthAPI.checkAuth() },
      { name: 'kyc', check: () => healthAPI.checkKYC() },
      { name: 'wallet', check: () => healthAPI.checkWallet() },
      { name: 'tokens', check: () => healthAPI.checkTokens() },
      { name: 'trade', check: () => healthAPI.checkTrade() },
      { name: 'social', check: () => healthAPI.checkSocial() }
    ];

    const results = await Promise.allSettled(
      services.map(async (service) => {
        try {
          const data = await service.check();
          return { name: service.name, status: 'OK', data };
        } catch (error) {
          return { name: service.name, status: 'ERROR', error: error.message };
        }
      })
    );

    return results.map((result, index) => ({
      service: services[index].name,
      ...result.status === 'fulfilled' ? result.value : { status: 'ERROR', error: result.reason }
    }));
  }
};

export default {
  auth: authAPI,
  kyc: kycAPI,
  wallet: walletAPI,
  tokens: tokenAPI,
  trade: tradeAPI,
  health: healthAPI,
}; 