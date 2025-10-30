/**
 * Veriff API Configuration for Momento MVP
 * Handles sandbox and production configurations for Veriff KYC integration
 */

export interface VeriffConfig {
  apiKey: string;
  secretKey: string;
  baseURL: string;
  environment: 'sandbox' | 'production';
  webhookUrl: string;
}

export const getVeriffConfig = (): VeriffConfig => {
  const environment = process.env.VERIFF_ENVIRONMENT || 'sandbox';
  const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3004';
  
  if (environment === 'sandbox') {
    return {
      apiKey: process.env.VERIFF_API_KEY_SANDBOX || '',
      secretKey: process.env.VERIFF_SECRET_KEY_SANDBOX || '',
      baseURL: process.env.VERIFF_BASE_URL || 'https://stationapi.veriff.com',
      environment: 'sandbox',
      webhookUrl: `${apiBaseUrl}/api/v1/kyc/webhook`
    };
  }
  
  // Production configuration (for future use)
  return {
    apiKey: process.env.VERIFF_API_KEY_PRODUCTION || '',
    secretKey: process.env.VERIFF_SECRET_KEY_PRODUCTION || '',
    baseURL: 'https://stationapi.veriff.com',
    environment: 'production',
    webhookUrl: `${apiBaseUrl}/api/v1/kyc/webhook`
  };
};

export const validateVeriffConfig = (config: VeriffConfig): boolean => {
  if (!config.apiKey) {
    console.error('❌ VERIFF_API_KEY_SANDBOX is required. Please check ENVIRONMENT_SETUP_KEYS.md');
    console.error('   Sign up at: https://station.veriff.com/ (contact sales for sandbox)');
    return false;
  }
  
  if (!config.secretKey) {
    console.error('❌ VERIFF_SECRET_KEY_SANDBOX is required. Please check ENVIRONMENT_SETUP_KEYS.md');
    return false;
  }
  
  if (config.secretKey.length < 32) {
    console.error('❌ Veriff secret key seems too short. Check your configuration.');
    return false;
  }
  
  return true;
};

// Export singleton instance
export const veriffConfig = getVeriffConfig();

