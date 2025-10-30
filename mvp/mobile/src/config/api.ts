/**
 * API Configuration for Momento Mobile App
 * Handles different environments (development, staging, production)
 */

export interface ApiConfig {
  AUTH_SERVICE: string;
  TOKEN_SERVICE: string;
  TRADE_SERVICE: string;
  KYC_SERVICE: string;
  WALLET_SERVICE: string;
  PRESALE_SERVICE: string;
  SOCIAL_SERVICE: string;
  ANALYTICS_SERVICE: string;
  SOLANA_RPC_URL: string;
}

const getApiConfig = (): ApiConfig => {
  // Check if we're in development mode
  const isDevelopment = __DEV__;
  
  if (isDevelopment) {
    // Local development configuration
    return {
      AUTH_SERVICE: 'http://localhost:3001',
      TOKEN_SERVICE: 'http://localhost:3002',
      TRADE_SERVICE: 'http://localhost:3003',
      KYC_SERVICE: 'http://localhost:3004',
      WALLET_SERVICE: 'http://localhost:3005',
      PRESALE_SERVICE: 'http://localhost:3006',
      SOCIAL_SERVICE: 'http://localhost:3007',
      ANALYTICS_SERVICE: 'http://localhost:3008',
      SOLANA_RPC_URL: 'https://api.devnet.solana.com'
    };
  }
  
  // QA/Production configuration
  // TODO: Update these URLs when deploying to QA/Production
  return {
    AUTH_SERVICE: 'https://auth-service.momento-qa.com',
    TOKEN_SERVICE: 'https://token-service.momento-qa.com',
    TRADE_SERVICE: 'https://trade-service.momento-qa.com',
    KYC_SERVICE: 'https://kyc-service.momento-qa.com',
    WALLET_SERVICE: 'https://wallet-service.momento-qa.com',
    PRESALE_SERVICE: 'https://presale-service.momento-qa.com',
    SOCIAL_SERVICE: 'https://social-service.momento-qa.com',
    ANALYTICS_SERVICE: 'https://analytics-service.momento-qa.com',
    SOLANA_RPC_URL: 'https://api.devnet.solana.com'
  };
};

export const API_CONFIG = getApiConfig();

// API endpoints
export const API_ENDPOINTS = {
  // Auth Service
  AUTH: {
    LOGIN: '/api/v1/auth/login',
    REGISTER: '/api/v1/auth/register',
    PROFILE: '/api/v1/auth/profile',
    LOGOUT: '/api/v1/auth/logout'
  },
  
  // KYC Service
  KYC: {
    START: '/api/v1/kyc/start',
    STATUS: '/api/v1/kyc/status',
    RESULT: '/api/v1/kyc/result'
  },
  
  // Wallet Service
  WALLET: {
    CREATE: '/api/v1/wallet/create',
    GET: '/api/v1/wallet',
    BALANCE: '/api/v1/wallet/:walletId/balance',
    TRANSACTIONS: '/api/v1/wallet/:walletId/transactions',
    TRANSFER: '/api/v1/wallet/:walletId/transfer'
  },
  
  // Token Service
  TOKEN: {
    LIST: '/api/v1/tokens',
    GET: '/api/v1/tokens/:symbol',
    PRICE: '/api/v1/tokens/:symbol/price',
    CREATE: '/api/v1/tokens'
  },
  
  // Trade Service
  TRADE: {
    QUOTE: '/api/v1/trade/quote',
    SWAP: '/api/v1/trade/swap',
    HISTORY: '/api/v1/trade/history',
    PAIRS: '/api/v1/trade/pairs'
  },
  
  // Social Service
  SOCIAL: {
    POSTS: '/api/v1/social/posts',
    STORIES: '/api/v1/social/stories',
    FOLLOW: '/api/v1/social/follow',
    LIKE: '/api/v1/social/posts/:postId/like'
  },
  
  // Health checks
  HEALTH: '/health'
};

export default API_CONFIG;

